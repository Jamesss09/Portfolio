import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SectionHeadingProps {
  title: string;
  /** Optional supporting content rendered beside the title on desktop. */
  children?: ReactNode;
}

/**
 * Single heading treatment for every section. The page reads like a
 * publication: a hairline above, the display title on the left rail, and the
 * supporting line on the right. Every section shares the same left edge.
 */
const SectionHeading = ({ title, children }: SectionHeadingProps) => {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mb-10 border-t border-border/70 pt-6 sm:mb-14 sm:pt-7"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div>
          <h2 className="font-display text-4xl font-medium leading-none tracking-tight text-text-primary sm:text-5xl">
            {title}
          </h2>
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 h-px w-14 origin-left bg-primary-soft/75"
          />
        </div>

        {children && (
          <div className="max-w-md text-sm font-light leading-relaxed text-text-secondary lg:text-right">
            {children}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SectionHeading;
