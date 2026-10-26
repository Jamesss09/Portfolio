import { useCallback, useEffect, useState } from 'react';

/**
 * Scroll-spy — tracks which page section is currently in view and returns
 * its id so navigation bars can highlight the matching link.
 *
 * The active section is the last section whose top has passed a reading marker
 * below the sticky header. Calculating from all sections on scroll is more
 * reliable than comparing only the entries changed by IntersectionObserver.
 */
export function useScrollSpy(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(ids[0] ?? null);

  const setActive = useCallback((id: string) => setActiveId(id), []);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    let frame: number | null = null;

    const updateActiveSection = () => {
      frame = null;
      // Header (64px) plus a small breathing room. This makes the active link
      // change when the next section reaches the part of the viewport a
      // visitor is normally reading, rather than only at its exact top edge.
      const readingMarker = 88;
      let nextActiveId = sections[0].id;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= readingMarker) {
          nextActiveId = section.id;
        } else {
          break;
        }
      }

      setActiveId(nextActiveId);
    };

    const scheduleUpdate = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [ids]);

  return { activeId, setActive };
}

export default useScrollSpy;
