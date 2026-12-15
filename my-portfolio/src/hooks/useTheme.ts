import {
  startTransition,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

/** `vibrant` = Royal Purple (primary, default); `minimalist` = light secondary. */
export type Theme = 'vibrant' | 'minimalist';

/** Viewport position of the control that started the theme change. */
interface ThemeOrigin {
  x: number;
  y: number;
}

const STORAGE_KEY = 'portfolio-theme';
const THEME_EVENT = 'portfolio-theme-change';
const THEME_APPLIED_EVENT = 'portfolio-theme-applied';

/**
 * View Transitions need a real browser and a visitor who has not asked for
 * reduced motion. Every other case falls back to an instant theme change.
 */
function canUseViewTransition() {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Theme written to the DOM but not yet published to React state. */
let pendingTheme: Theme | null = null;

/** Monotonic id so a superseded transition cannot publish stale state. */
let transitionSeq = 0;

function readAppliedTheme(): Theme {
  if (typeof document === 'undefined') return 'vibrant';
  return document.documentElement.classList.contains('theme-minimalist')
    ? 'minimalist'
    : 'vibrant';
}

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'vibrant';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'minimalist' || stored === 'vibrant') return stored;
  } catch {
    /* private mode — fall through to default */
  }
  return 'vibrant';
}

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'minimalist') {
    root.classList.add('theme-minimalist');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  } else {
    root.classList.remove('theme-minimalist');
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
  // DOM truth for small controls. They flip immediately while heavier
  // widgets wait for the View Transition to finish.
  window.dispatchEvent(new CustomEvent<Theme>(THEME_APPLIED_EVENT, { detail: theme }));
}

function subscribeAppliedTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_APPLIED_EVENT, onStoreChange);
  return () => window.removeEventListener(THEME_APPLIED_EVENT, onStoreChange);
}

/**
 * Theme currently applied to `<html>`. Updates the moment the class flips,
 * so the toggle's icon and label never lag behind the reveal. Heavy,
 * theme-dependent widgets should use `useTheme()` instead: its state is
 * published after the reveal to keep the animation free of long renders.
 */
export function useAppliedTheme(): Theme {
  return useSyncExternalStore(
    subscribeAppliedTheme,
    readAppliedTheme,
    () => 'vibrant'
  );
}

/**
 * Shared theme state. Multiple hook instances stay in sync through a
 * window event, so the GitHub calendar, 3D scene and toggle can each call
 * `useTheme()` without prop drilling. Small controls should use
 * `useAppliedTheme()` so they react before the reveal finishes.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  // Apply, persist and broadcast whenever this instance's theme changes
  // (including mount). Side effects live here — never inside a state
  // updater. Updaters run during render and React may discard that work,
  // which previously dropped the toggle's update entirely (the event
  // dispatched mid-render set state on other instances while ThemeToggle
  // was still rendering).
  useEffect(() => {
    // A newer transition owns the DOM. Do not let a delayed effect overwrite
    // it (or its stored preference) with stale state.
    if (pendingTheme) return;
    applyTheme(theme);
    window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
  }, [theme]);

  // Stay in sync when another instance changes the theme.
  useEffect(() => {
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Theme>).detail;
      if (next === 'vibrant' || next === 'minimalist') setThemeState(next);
    };
    window.addEventListener(THEME_EVENT, onChange);
    return () => window.removeEventListener(THEME_EVENT, onChange);
  }, []);

  const setTheme = useCallback((next: Theme, origin?: ThemeOrigin) => {
    const seq = ++transitionSeq;
    pendingTheme = next;

    const commitDom = () => {
      // A newer click may already have superseded this transition.
      if (seq !== transitionSeq) return;
      applyTheme(next);
      if (pendingTheme === next) pendingTheme = null;
    };

    const publish = () => {
      if (seq !== transitionSeq) return;
      startTransition(() => {
        if (seq !== transitionSeq) return;
        setThemeState(next);
        window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: next }));
      });
    };

    if (!origin || !canUseViewTransition()) {
      commitDom();
      setThemeState(next);
      window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: next }));
      return;
    }

    const root = document.documentElement;
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y)
    );
    root.style.setProperty('--theme-x', `${origin.x}px`);
    root.style.setProperty('--theme-y', `${origin.y}px`);
    root.style.setProperty('--theme-r', `${radius}px`);

    const transition = document.startViewTransition(commitDom);

    // Publish React state after the reveal finishes. Theme-dependent widgets
    // then recolor behind a completed animation instead of competing with it
    // for main-thread frames.
    transition.ready.catch(() => {});
    transition.finished.then(publish).catch(() => {
      if (seq !== transitionSeq) return;
      publish();
    });
  }, []);

  const toggle = useCallback(
    (origin?: ThemeOrigin) => {
      const current = pendingTheme ?? readAppliedTheme();
      setTheme(current === 'vibrant' ? 'minimalist' : 'vibrant', origin);
    },
    [setTheme]
  );

  return { theme, setTheme, toggle, isMinimalist: theme === 'minimalist' };
}
