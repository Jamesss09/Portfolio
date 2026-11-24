import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../hooks/useTheme';
import type { SkillCategory, TechSkill } from '../../data/techStack';
import TechBrainFallback from './TechBrainFallback';
import TechBrainScene from './TechBrainScene';

interface TechBrainProps {
  activeCategory: SkillCategory | 'All';
  selectedSkill: TechSkill;
  onSelect: (skill: TechSkill) => void;
}

function supportsWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

class BrainErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <TechBrainFallback /> : this.props.children;
  }
}

const TechBrain = ({ activeCategory, selectedSkill, onSelect }: TechBrainProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [resetKey, setResetKey] = useState(0);
  const [canRender3D] = useState(supportsWebGL);
  const [active, setActive] = useState(true);
  const reducedMotion = useReducedMotion() ?? false;
  const { isMinimalist } = useTheme();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative h-[500px] overflow-hidden sm:h-[580px] lg:h-[640px]"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 sm:p-5">
        <span className="rounded-full border border-border bg-bg-card/80 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-text-secondary backdrop-blur">
          Drag to rotate · Select a node
        </span>
        {canRender3D && (
          <button
            type="button"
            onClick={() => setResetKey((key) => key + 1)}
            className="pointer-events-auto grid size-9 place-items-center rounded-full border border-border bg-bg-card/80 text-text-secondary backdrop-blur transition-colors hover:border-primary/60 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
            aria-label="Reset 3D brain view"
            title="Reset view"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      <BrainErrorBoundary>
        {canRender3D ? (
          <TechBrainScene
            key={resetKey}
            activeCategory={activeCategory}
            selectedSkill={selectedSkill}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
            isMinimalist={isMinimalist}
            active={active}
          />
        ) : (
          <TechBrainFallback />
        )}
      </BrainErrorBoundary>

    </div>
  );
};

export default TechBrain;
