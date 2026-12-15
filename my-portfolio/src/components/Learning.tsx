import { motion } from 'framer-motion';
import SectionHeading from './ui/SectionHeading';
import { learningJourney, projects } from '../../shared/portfolio';

const columnReveal = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const, staggerChildren: 0.06 },
  },
};

const rowReveal = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
};

const Learning = () => {
  return (
    <section
      id="learning"
      className="relative border-t border-border/50 bg-bg-dark/35 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeading title="My Journey" />

        <motion.div
          variants={columnReveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-12 border-t border-border/70 pt-10 lg:grid-cols-2 lg:gap-0 lg:border-t-0 lg:pt-0"
        >
          {/* What I've built */}
          <div className="lg:pr-14">
            <h3 className="text-[10px] font-medium uppercase tracking-[0.24em] text-text-secondary">
              What I&apos;ve built
            </h3>
            <ul className="mt-6 space-y-0">
              {projects.map((project) => (
                <motion.li
                  key={project.id}
                  variants={rowReveal}
                  className="border-b border-border/60 py-5 first:border-t first:border-border/60"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-display text-xl font-medium leading-tight text-text-primary sm:text-2xl">
                      {project.name}
                    </p>
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-light leading-relaxed text-text-secondary">
                    {project.summary}
                  </p>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* What I'm learning */}
          <div className="lg:border-l lg:border-border/70 lg:pl-14">
            <h3 className="text-[10px] font-medium uppercase tracking-[0.24em] text-text-secondary">
              What I&apos;m learning
            </h3>
            <ul className="mt-6 space-y-0">
              {learningJourney.map((item) => (
                <motion.li
                  key={item.name}
                  variants={rowReveal}
                  className="group border-b border-border/60 py-5 first:border-t first:border-border/60"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      aria-hidden
                      className="mt-2 size-1 shrink-0 rotate-45 bg-primary-soft/70 transition-colors group-hover:bg-accent-gold"
                    />
                    <div>
                      <h4 className="font-display text-xl font-medium text-text-primary">
                        {item.name}
                      </h4>
                      <p className="mt-1 text-sm font-light text-text-secondary">{item.note}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Learning;
