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
      className="grid h-[500px] place-items-center sm:h-[580px] lg:h-[620px]"
      role="status"
    >
      <div className="text-center">
        <span className="relative mx-auto grid size-14 place-items-center border border-primary/30 bg-primary/10 text-primary-light">
          <span className="absolute inset-0 animate-ping border border-primary/20" />
          <BrainCircuit size={24} aria-hidden="true" />
        </span>
        <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-text-secondary">
          Initializing neural network…
        </p>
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
    <section
      id="skills"
      className="relative overflow-hidden border-t border-border/50 bg-bg-dark/35 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeading title="Tools & Technologies">
          <p>
            Technologies I&apos;ve used across web, mobile, backend, and machine-learning projects.
          </p>
        </SectionHeading>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          {/* Index rail — categories live above the stage instead of
              wrapping inside the narrow detail column. */}
          <div className="border-y border-border/70 py-4">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <h3 className="shrink-0 font-display text-2xl font-medium text-text-primary">
                Technology index
              </h3>

              <div
                role="group"
                aria-label="Filter technologies by category"
                className="lg:overflow-visible"
              >
                <div className="flex flex-wrap gap-x-5 gap-y-3 xl:min-w-max xl:flex-nowrap xl:gap-6">
                  {(['All', ...techCategories] as const).map((category) => {
                    const active = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={active}
                        onClick={() => chooseCategory(category)}
                        className={`relative whitespace-nowrap pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                          active
                            ? 'text-text-primary'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {category}
                        <span
                          aria-hidden
                          className={`absolute inset-x-0 -bottom-1 h-px origin-left bg-primary-soft transition-transform duration-300 ${
                            active ? 'scale-x-100' : 'scale-x-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.65fr)] lg:gap-0">
            <div className="relative min-w-0 lg:pr-10">
              <BrainExperience
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onSelect={chooseSkill}
              />
            </div>

            <div className="flex min-w-0 flex-col border-t border-border/70 pt-8 lg:border-l lg:border-t-0 lg:py-8 lg:pl-10">
              <div
                className="border border-border/70 bg-bg-card/55 p-5"
                aria-live="polite"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center border border-border/80 bg-bg-primary/60">
                    <TechLogo source={selectedSkill.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-medium text-text-primary">
                      {selectedSkill.name}
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-text-secondary">
                      {selectedSkill.category}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm font-light leading-relaxed text-text-secondary">
                  {selectedSkill.description}
                </p>
              </div>

              <div className="mt-5 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:max-h-none lg:flex-1 lg:content-start lg:grid-cols-2">
                {visibleSkills.map((skill) => {
                  const selected = selectedSkill.name === skill.name;
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => chooseSkill(skill)}
                      aria-pressed={selected}
                      className={`flex min-w-0 items-center gap-2 border px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                        selected
                          ? 'border-primary/60 bg-primary/15 text-text-primary'
                          : 'border-border/70 bg-bg-primary/25 text-text-secondary hover:border-primary/40 hover:text-text-primary'
                      }`}
                    >
                      <TechLogo source={skill.icon} size={12} />
                      <span className="truncate">{skill.name}</span>
                    </button>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="mt-auto block pt-6"
              >
                <span className="block h-px w-12 bg-primary-soft/35" />
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
