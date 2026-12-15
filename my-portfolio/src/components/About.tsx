import { motion } from 'framer-motion';
import profilePic from '../assets/Profile.webp';
import ResumeCard from './ResumeCard';
import SectionHeading from './ui/SectionHeading';
import { identity, openToCategories, profile, stats } from '../../shared/portfolio';

// Quick facts shown in the About grid — single-sourced from
// `shared/portfolio` so the site and Jamelet stay in sync.
const quickFacts = [
  { label: 'Location', value: profile.location },
  { label: 'Education', value: profile.education },
];

// Break the long intro at its natural sentence boundary — same words, easier scan.
const introParagraphs = identity.intro.split(
  /(?<=\.)\s+(?=I approach development)/
);

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

const About = () => {
  return (
    <section id="about" className="relative py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
        <SectionHeading title="About Me" />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="grid items-start gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20"
        >
          {/* Portrait plate */}
          <motion.div variants={item} className="relative mx-auto w-full max-w-sm lg:mx-0">
            <div
              aria-hidden
              className="absolute -left-4 -top-4 h-full w-full border border-border/60"
            />
            <div className="relative border border-border/80 bg-bg-card p-2">
              <div className="relative overflow-hidden border border-border/50">
                <img
                  src={profilePic}
                  alt="James Carl Enquig"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover object-[50%_28%] saturate-[0.92]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-primary/55 via-transparent to-transparent"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 left-3 size-1.5 rotate-45 bg-accent-gold"
                />
              </div>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-px bg-primary-soft/20"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-6 -right-6 h-px w-24 bg-primary-soft/20"
            />
          </motion.div>

          {/* Copy column */}
          <div>
            <div className="max-w-[64ch] space-y-5">
              {introParagraphs.map((paragraph) => (
                <motion.p
                  key={paragraph.slice(0, 24)}
                  variants={item}
                  className="text-[1.0625rem] font-light leading-8 text-text-secondary"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            {/* Quick facts — a ledger, not two more cards */}
            <motion.dl
              variants={item}
              className="mt-9 grid grid-cols-2 border-y border-border/70"
            >
              {quickFacts.map((fact, index) => (
                <div
                  key={fact.label}
                  className={`py-4 ${index > 0 ? 'border-l border-border/70 pl-6' : 'pr-6'}`}
                >
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-text-secondary">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-[15px] font-medium text-text-primary">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </motion.dl>

            {/* Open-to list */}
            <motion.div variants={item} className="mt-7">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-text-secondary">
                Open to
              </p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5">
                {openToCategories.map((category) => (
                  <span
                    key={category}
                    className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.11em] text-text-primary/85"
                  >
                    <span aria-hidden className="size-1 rotate-45 bg-primary-soft/75" />
                    {category}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div variants={item} className="mt-9">
              <ResumeCard />
            </motion.div>

            <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                className="inline-flex items-center border border-text-primary bg-text-primary px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-bg-primary transition-colors hover:border-primary-soft hover:bg-primary-soft"
              >
                Get In Touch
              </a>
              <a
                href="#projects"
                className="inline-flex items-center border border-border/80 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-text-secondary transition-colors hover:border-primary/60 hover:text-text-primary"
              >
                View Projects
              </a>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats ledger */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mt-20 grid border-y border-border/70 sm:mt-24 sm:grid-cols-3"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              variants={item}
              className={`flex flex-col gap-2 py-7 sm:px-8 ${
                index > 0 ? 'border-t border-border/70 sm:border-l sm:border-t-0' : 'sm:pl-0'
              }`}
            >
              <p className="font-display text-5xl font-medium leading-none text-text-primary md:text-6xl">
                {stat.value}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default About;
