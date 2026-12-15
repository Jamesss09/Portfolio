import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import { identity, learningJourney, profile, projects } from '../../shared/portfolio';

// Facts come from the shared portfolio data so the section, the rest of the
// site, and Jamelet can never drift apart.
const ongoingProject =
  projects.find((project) => project.status === 'Ongoing') ?? projects[0];

const rows = [
  {
    label: 'Building',
    title: 'Capstone project',
    body: ongoingProject.name,
    href: '#projects',
    linkLabel: 'View the case study',
  },
  {
    label: 'Learning',
    title: identity.currentFocus,
    body: learningJourney.map((item) => item.name).join(' · '),
    href: '#learning',
    linkLabel: 'See the learning journey',
  },
  {
    label: 'Open to',
    title: profile.openTo,
    body: `${profile.location} · ${profile.education}`,
    href: '#contact',
    linkLabel: 'Start a conversation',
  },
];

/**
 * Compact editorial band between the journey and the contribution calendar.
 * It answers the visitor's first question — what is James doing right now —
 * without repeating the full About or Projects copy.
 */
const Now = () => {
  const reduced = useReducedMotion() ?? false;

  return (
    <section
      id="now"
      className="relative border-t border-border/50 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeading title="Now">
          <p>A short update on what I am building, learning, and open to right now.</p>
        </SectionHeading>

        <div className="grid border-y border-border/70 md:grid-cols-3">
          {rows.map((row, index) => (
            <motion.article
              key={row.label}
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced ? 0 : index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`flex flex-col gap-3 py-7 md:px-8 ${
                index > 0
                  ? 'border-t border-border/70 md:border-l md:border-t-0'
                  : 'md:pl-0'
              }`}
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-text-secondary">
                {row.label}
              </p>
              <h3 className="font-display text-xl font-medium leading-tight text-text-primary sm:text-2xl">
                {row.title}
              </h3>
              <p className="max-w-sm text-sm font-light leading-relaxed text-text-secondary">
                {row.body}
              </p>
              <a
                href={row.href}
                className="mt-auto inline-flex items-center gap-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-soft transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
              >
                {row.linkLabel}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Now;
