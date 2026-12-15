import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, ExternalLink, Eye } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import ProjectDetailModal from './ProjectDetailModal';
import SectionHeading from './ui/SectionHeading';
import capstoneImage from '../assets/Capstone.jpg';
import capstoneWebDashboard from '../assets/capstone/web-admin-dashboard.png';
import capstoneWebAnswerKeys from '../assets/capstone/web-answer-keys.png';
import capstoneWebResults from '../assets/capstone/web-exam-results.png';
import capstoneMobileHome from '../assets/capstone/mobile-scanner-home.png';
import capstoneMobileProcessing from '../assets/capstone/mobile-processing.png';
import capstoneMobileResult from '../assets/capstone/mobile-view-result.png';
import internTrackImage from '../assets/interntrack/interntrack-mobile-banner.png';
import internTrackShot1 from '../assets/interntrack/InternTrack-1.jpg';
import { projects as sharedProjects, projectsFooter } from '../../shared/portfolio';

const artwork: Record<string, { image: string; images: string[] }> = {
  capstone: {
    image: capstoneImage,
    images: [
      capstoneWebDashboard,
      capstoneWebAnswerKeys,
      capstoneWebResults,
      capstoneMobileHome,
      capstoneMobileProcessing,
      capstoneMobileResult,
    ],
  },
  interntrack: {
    image: internTrackImage,
    images: [internTrackImage, internTrackShot1],
  },
};

const projects = sharedProjects.map((project) => ({
  ...project,
  ...artwork[project.id],
}));

const DRAG_THRESHOLD = 55;

function useCompactCarousel() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const onChange = (event: MediaQueryListEvent) => setCompact(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return compact;
}

const Projects = () => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [twoItemSide, setTwoItemSide] = useState<1 | -1>(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const compact = useCompactCarousel();
  const count = projects.length;

  const navigate = (step: 1 | -1) => {
    setDirection(step);
    setIndex((current) => ((current + step) % count + count) % count);
    if (count === 2) setTwoItemSide(step === 1 ? -1 : 1);
  };

  const goTo = (target: number) => {
    if (target === index) return;
    if (count === 2) {
      navigate(twoItemSide);
      return;
    }

    const forward = (target - index + count) % count;
    const backward = (index - target + count) % count;
    const step: 1 | -1 = forward <= backward ? 1 : -1;
    setDirection(step);
    setIndex(target);
  };

  const relativeOffset = (projectIndex: number) => {
    if (projectIndex === index) return 0;
    if (count === 2) return twoItemSide;

    let offset = projectIndex - index;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;
    return offset;
  };

  const current = projects[index];
  const currentLinks =
    'links' in current.details ? current.details.links ?? [] : [];
  const detailProject = projects.find((project) => project.id === detailId);

  return (
    <section
      id="projects"
      className="relative border-t border-border/50 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeading title="Projects">
          <p>Selected work across web, mobile, and applied machine learning.</p>
        </SectionHeading>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected projects"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              navigate(-1);
            }
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              navigate(1);
            }
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
        >
          {/* Perspective stage */}
          <div className="relative border-y border-border/60 bg-bg-dark/20 py-6 sm:py-8">
            <div
              className="relative h-[300px] overflow-hidden sm:h-[460px] lg:h-[480px]"
              style={{ perspective: '1400px', perspectiveOrigin: '50% 48%' }}
            >
              {projects.map((project, projectIndex) => {
                const offset = relativeOffset(projectIndex);
                const active = offset === 0;
                const nearby = Math.abs(offset) <= 1;
                const side = offset < 0 ? -1 : 1;
                const x = active
                  ? '-50%'
                  : side < 0
                    ? compact
                      ? '-112%'
                      : '-116%'
                    : compact
                      ? '12%'
                      : '16%';

                return (
                  <motion.button
                    key={project.id}
                    type="button"
                    initial={false}
                    animate={{
                      x,
                      y: '-50%',
                      scale: active ? 1 : compact ? 0.84 : 0.78,
                      rotateY: reducedMotion || active ? 0 : side * -30,
                      opacity: active ? 1 : nearby ? 0.48 : 0,
                      z: active ? 0 : -130,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 240, damping: 28, mass: 0.85 }
                    }
                    drag={active ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.13}
                    dragMomentum={false}
                    onDragEnd={(_event, info) => {
                      if (info.offset.x <= -DRAG_THRESHOLD) navigate(1);
                      else if (info.offset.x >= DRAG_THRESHOLD) navigate(-1);
                    }}
                    onClick={() => {
                      if (active) setDetailId(project.id);
                      else navigate(side as 1 | -1);
                    }}
                    aria-current={active ? 'true' : undefined}
                    aria-label={
                      active
                        ? `Open case study for ${project.name}`
                        : `Bring ${project.name} into focus`
                    }
                    tabIndex={nearby ? 0 : -1}
                    className={`absolute left-1/2 top-1/2 w-[76%] max-w-[660px] overflow-hidden border bg-bg-card text-left shadow-[0_38px_80px_-36px_rgba(0,0,0,0.92)] [transform-style:preserve-3d] sm:w-[64%] lg:w-[48%] ${
                      active
                        ? 'z-20 cursor-grab border-primary/60 active:cursor-grabbing'
                        : 'z-10 cursor-pointer border-border/70 hover:border-primary/50'
                    }`}
                    style={{ pointerEvents: nearby ? 'auto' : 'none' }}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-border/50 bg-bg-primary">
                      <img
                        src={project.image}
                        alt={`${project.name} project artwork`}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={`h-full w-full object-contain p-4 transition-[filter,transform] duration-500 sm:p-6 ${
                          active ? 'scale-100' : 'scale-95 grayscale-[35%]'
                        }`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-bg-primary/45 via-transparent to-transparent"
                      />
                    </div>
                    <div
                      className={`flex items-end gap-4 px-4 py-4 transition-opacity duration-300 sm:px-6 ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-text-secondary">
                          Project {String(projectIndex + 1).padStart(2, '0')}
                        </span>
                        <p className="mt-1.5 line-clamp-4 font-display text-lg font-medium leading-tight text-text-primary sm:text-2xl">
                          {project.name}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`mb-1 h-px w-6 shrink-0 transition-colors ${
                          active ? 'bg-primary-soft' : 'bg-border'
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          {count > 1 && (
            <div className="mt-4 flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Previous project"
                className="grid size-10 place-items-center border border-border/70 bg-bg-card/25 text-text-secondary transition-colors hover:border-primary/60 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1" aria-label="Choose project">
                {projects.map((project, projectIndex) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => goTo(projectIndex)}
                    aria-label={`Show ${project.name}`}
                    aria-current={projectIndex === index ? 'true' : undefined}
                    className="group grid h-6 min-w-6 place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px transition-all duration-300 ${
                        projectIndex === index
                          ? 'w-6 bg-primary-soft'
                          : 'w-3 bg-border group-hover:bg-primary/50'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate(1)}
                aria-label="Next project"
                className="grid size-10 place-items-center border border-border/70 bg-bg-card/25 text-text-secondary transition-colors hover:border-primary/60 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}

          <p className="sr-only" aria-live="polite">
            Showing project {index + 1} of {count}: {current.name}
          </p>
        </div>

        {/* Details for the focused project stay flat and fully readable. */}
        <div className="mx-auto mt-12 max-w-6xl border-y border-border/70 py-9 sm:py-11">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={current.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -24 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: 'easeOut' }}
              className="grid gap-7 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
                  <span>Project {String(index + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true" className="h-px w-8 bg-border" />
                  <span className="inline-flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-green-400" />
                    {current.status}
                  </span>
                </div>
                <h3 className="mt-4 max-w-3xl font-display text-3xl font-medium leading-tight text-text-primary sm:text-4xl">
                  {current.name}
                </h3>
                <p className="mt-4 max-w-3xl text-sm font-light leading-relaxed text-text-secondary sm:text-base">
                  {current.summary}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-6">
                <div className="flex flex-wrap gap-2">
                  {current.tech.map((tech) => (
                    <span
                      key={tech}
                      className="border border-border/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-text-secondary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="button"
                    onClick={() => setDetailId(current.id)}
                    className="inline-flex items-center gap-2 border border-primary/50 bg-primary/10 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-soft transition-colors hover:bg-primary/20 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                  >
                    <Eye size={14} aria-hidden="true" />
                    View Case Study
                  </button>
                  {currentLinks.map((link) => {
                    const Icon = link.kind === 'download' ? Download : ExternalLink;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-soft transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                      >
                        <Icon size={14} aria-hidden="true" />
                        {link.label}
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    );
                  })}
                  <a
                    href={current.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                  >
                    <GithubIcon width={14} height={14} />
                    GitHub
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 text-center text-sm font-light text-text-secondary"
        >
          {projectsFooter}
        </motion.p>

        {detailProject && (
          <ProjectDetailModal
            open
            onClose={() => setDetailId(null)}
            name={detailProject.name}
            status={detailProject.status}
            repo={detailProject.repo}
            image={detailProject.image}
            details={detailProject.details}
            images={detailProject.images}
          />
        )}
      </div>
    </section>
  );
};

export default Projects;
