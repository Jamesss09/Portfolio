import { motion } from 'framer-motion';
import { Download, FileText } from 'lucide-react';

/**
 * Resume download card for the About section.
 *
 * The file itself lives in `public/` so Vite serves it verbatim at a stable
 * URL with no bundling or re-encoding — the bytes on disk are identical to the
 * uploaded PDF. The `download` attribute gives the visitor a clean filename
 * regardless of what the source file was called.
 */

const RESUME_URL = '/JamesResume.pdf';
const RESUME_FILENAME = 'James_Carl_Enquig_Resume.pdf';

const ResumeCard = () => {
  return (
    <motion.a
      href={RESUME_URL}
      download={RESUME_FILENAME}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      className="group flex flex-wrap items-center gap-x-4 gap-y-3 border border-border/70 bg-bg-card/35 px-4 py-4 transition-colors hover:border-primary/60 focus-visible:border-primary-light focus-visible:outline-none"
      aria-label={`Download resume (${RESUME_FILENAME})`}
    >
      <span className="grid size-10 shrink-0 place-items-center border border-primary/30 bg-primary/10 text-primary-light transition-colors group-hover:bg-primary/20">
        <FileText size={18} aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text-primary">My Resume</span>
        <span className="block text-[11px] tracking-wide text-text-secondary">
          PDF · Curriculum Vitae · Available on request
        </span>
      </span>

      <span className="inline-flex w-full basis-full items-center gap-2 border-t border-border/50 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-soft transition-colors group-hover:text-primary-light sm:w-auto sm:basis-auto sm:border-t-0 sm:pt-0">
        <Download size={13} aria-hidden="true" />
        Download Resume
      </span>
    </motion.a>
  );
};

export default ResumeCard;
