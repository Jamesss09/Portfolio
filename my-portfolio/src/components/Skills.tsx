import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
} from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit } from 'lucide-react';
import TechLogo from './TechLogo';
import SectionHeading from './ui/SectionHeading';
import { techCategories, techSkills, type SkillCategory, type TechSkill } from '../data/techStack';

const LazyTechBrain = lazy(() => import('./skills/TechBrain'));

type TechBrainProps = ComponentProps<typeof LazyTechBrain>;

function BrainLoadingState() {
  return (
    <div
      className="grid h-[500px] place-items-center bg-bg-primary/20 sm:h-[580px] lg:h-[640px]"
      role="status"
    >
      <div className="text-center">
        <span className="relative mx-auto grid size-16 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary-light">
          <span className="absolute inset-0 animate-ping rounded-full border border-primary/20" />
          <BrainCircuit size={28} aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm text-text-secondary">Initializing neural network…</p>
      </div>
    </div>
  );
}

/** Defers the sizeable WebGL bundle until the section is close to view. */
function BrainExperience(props: TechBrainProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = mountRef.current;
    if (!element || nearViewport) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearViewport(true);
        observer.disconnect();
      },
      { rootMargin: '350px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [nearViewport]);

  return (
    <div ref={mountRef}>
      {nearViewport ? (
        <Suspense fallback={<BrainLoadingState />}>
          <LazyTechBrain {...props} />
        </Suspense>
      ) : (
        <BrainLoadingState />
      )}
    </div>
  );
}

const Skills = () => {
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'All'>('All');
  const [selectedSkill, setSelectedSkill] = useState<TechSkill>(techSkills[0]);

  const visibleSkills =
    activeCategory === 'All'
      ? techSkills
      : techSkills.filter((skill) => skill.category === activeCategory);

  const chooseCategory = (category: SkillCategory | 'All') => {
    setActiveCategory(category);
    if (category === 'All' || selectedSkill.category === category) return;
    const firstMatch = techSkills.find((skill) => skill.category === category);
    if (firstMatch) setSelectedSkill(firstMatch);
  };

  const chooseSkill = (skill: TechSkill) => {
    setSelectedSkill(skill);
    if (activeCategory !== 'All' && activeCategory !== skill.category) {
      setActiveCategory(skill.category);
    }
  };

  return (
    <section id="skills" className="bg-bg-dark/75 px-6 py-20">
      <div className="mx-auto w-full max-w-[1400px]">
        <SectionHeading title="Tools & Technologies">
          <p className="mx-auto max-w-2xl text-sm font-light leading-relaxed text-text-secondary sm:text-base">
            Technologies I&apos;ve used across web, mobile, backend, and machine-learning projects.
          </p>
        </SectionHeading>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="w-full"
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.75fr)_minmax(340px,0.65fr)] lg:gap-10 xl:gap-14">
            <div className="relative min-w-0">
              <BrainExperience
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onSelect={chooseSkill}
              />
            </div>

            <div className="flex min-w-0 flex-col border-t border-border pt-8 lg:border-l lg:border-t-0 lg:py-10 lg:pl-10 xl:pl-14">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-3xl font-medium text-text-primary">
                  Technology index
                </h3>
              </div>

              <div
                className="mt-5 overflow-x-auto border-b border-border lg:overflow-visible"
                aria-label="Filter technologies by category"
              >
                <div className="flex min-w-max gap-6 lg:min-w-0 lg:flex-wrap lg:gap-x-5 lg:gap-y-0">
                  {(['All', ...techCategories] as const).map((category) => {
                    const active = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={active}
                        onClick={() => chooseCategory(category)}
                        className={`-mb-px border-b-2 pb-3 pt-1 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                          active
                            ? 'border-primary-light text-text-primary'
                            : 'border-transparent text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="mt-6 border-l-2 border-primary-light bg-bg-primary/45 p-4"
                aria-live="polite"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-bg-card">
                    <TechLogo source={selectedSkill.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-text-primary">
                      {selectedSkill.name}
                    </p>
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
                      {selectedSkill.category}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm font-light leading-relaxed text-text-secondary">
                  {selectedSkill.description}
                </p>
              </div>

              <div className="mt-5 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2">
                {visibleSkills.map((skill) => {
                  const selected = selectedSkill.name === skill.name;
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => chooseSkill(skill)}
                      aria-pressed={selected}
                      className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                        selected
                          ? 'border-primary/60 bg-primary/15 text-text-primary'
                          : 'border-border bg-bg-primary/25 text-text-secondary hover:border-primary/40 hover:text-text-primary'
                      }`}
                    >
                      <TechLogo source={skill.icon} size={12} />
                      <span className="truncate">{skill.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
