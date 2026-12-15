import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Code,
  FolderOpen,
  Home,
  Mail,
  Menu,
  User,
  X,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Home', href: '#hero', id: 'hero', icon: Home },
  { name: 'About', href: '#about', id: 'about', icon: User },
  { name: 'Skills', href: '#skills', id: 'skills', icon: Code },
  { name: 'Projects', href: '#projects', id: 'projects', icon: FolderOpen },
  { name: 'My Journey', href: '#learning', id: 'learning', icon: BookOpen },
  { name: 'Contact', href: '#contact', id: 'contact', icon: Mail },
];

/** Stable list of section ids the scroll-spy watches (module scope → stable ref). */
const SECTION_IDS = navItems.map((item) => item.id);

/**
 * Sticky top navigation. Brand left, quiet uppercase links centre/right,
 * theme switcher always reachable, hamburger menu on mobile. A hairline
 * reading-progress indicator closes the bar at the bottom.
 *
 * The link matching the section currently in view (scroll-spy) renders as
 * active; clicking a link snaps the active state immediately and lets the
 * smooth anchor scroll (CSS) take over.
 */
const TopBar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const { activeId, setActive } = useScrollSpy(SECTION_IDS);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Close the mobile menu on Escape or an outside press, and hand focus back
  // to the toggle when Escape dismisses it.
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (mobileNavRef.current?.contains(target)) return;
      if (menuButtonRef.current?.contains(target)) return;
      setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg-primary/80 backdrop-blur-xl">
      <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-6 md:px-10">
        {/* Brand */}
        <a href="#hero" className="flex shrink-0 items-center gap-3">
          <img
            src="/jce-logo.svg"
            alt="JCE logo"
            width={32}
            height={32}
            className="size-8 rounded-sm ring-1 ring-border/80"
          />
          <span className="hidden text-[13px] font-medium uppercase leading-tight tracking-[0.14em] text-text-primary sm:block">
            James Carl Enquig
          </span>
        </a>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = item.id === activeId;
            return (
              <a
                key={item.name}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => setActive(item.id)}
                className={cn(
                  'relative px-3 py-2 text-[11px] font-medium uppercase tracking-[0.19em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light',
                  'after:absolute after:inset-x-3 after:bottom-0 after:h-px after:origin-left after:bg-primary-soft after:transition-transform after:duration-300',
                  isActive
                    ? 'text-text-primary after:scale-x-100'
                    : 'text-text-secondary after:scale-x-0 hover:text-text-primary hover:after:scale-x-100'
                )}
              >
                {item.name}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {/* Mobile hamburger */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="grid size-9 place-items-center rounded-sm border border-border/80 text-text-secondary transition-colors hover:border-primary/60 hover:text-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light lg:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Reading progress */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary-soft/80 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav
          ref={mobileNavRef}
          id="mobile-nav"
          aria-label="Mobile"
          className="animate-fade-in border-t border-border/70 bg-bg-primary/95 px-6 pb-5 pt-2 lg:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            return (
              <a
                key={item.name}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  setActive(item.id);
                  setMenuOpen(false);
                }}
                className={cn(
                  'flex items-center gap-3 border-b border-border/40 px-1 py-3 text-[12px] uppercase tracking-[0.16em] transition-colors last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-inset',
                  isActive
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <span aria-hidden="true" className="ml-auto h-px w-8 bg-primary-soft" />
                )}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
};

export default TopBar;
