import { cloneElement, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactElement } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GitHubCalendar } from 'react-github-calendar';
import { GithubIcon } from './SocialIcons';
import SectionHeading from './ui/SectionHeading';
import { useTheme } from '../hooks/useTheme';
import { links } from '../../shared/portfolio';

const GITHUB_USERNAME = links.githubHandle;

type BlockElement = Parameters<NonNullable<ComponentProps<typeof GitHubCalendar>['renderBlock']>>[0];

const SCALE_BY_LEVEL = [0.7, 0.82, 0.9, 0.98, 1.08] as const;

function styleNodeBlock(
  block: BlockElement,
  level: number,
  isMinimalist: boolean,
): ReactElement {
  const x = Number(block.props.x ?? 0);
  const y = Number(block.props.y ?? 0);
  const width = Number(block.props.width ?? 12);
  const height = Number(block.props.height ?? 12);
  const cx = x + width / 2;
  const cy = y + height / 2;
  const clamped = Math.min(4, Math.max(0, level));
  const scale = SCALE_BY_LEVEL[clamped] ?? 1;
  const size = width * scale;
  const glow =
    !isMinimalist && clamped >= 3 ? 'drop-shadow(0 0 5px rgba(167, 139, 250, 0.65))' : undefined;

  return cloneElement(block, {
    x: cx - size / 2,
    y: cy - size / 2,
    width: size,
    height: size,
    rx: size / 2,
    ry: size / 2,
    style: { ...block.props.style, filter: glow, transition: 'all 180ms ease' },
  });
}

function formatActivityDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const GitHubContributions = () => {
  const { isMinimalist } = useTheme();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(currentYear);
  const calendarScrollRef = useRef<HTMLDivElement>(null);
  const autoScrolledRef = useRef(false);

  const yearOptions = useMemo<number[]>(
    () => [currentYear, currentYear - 1],
    [currentYear],
  );

  // On phones the calendar is wider than the panel. Start at the most recent
  // weeks instead of January, where the year is mostly empty.
  useEffect(() => {
    autoScrolledRef.current = false;
    const el = calendarScrollRef.current;
    if (!el) return;

    const scrollToLatest = () => {
      if (autoScrolledRef.current || window.innerWidth >= 1280) return;
      if (el.scrollWidth <= el.clientWidth + 1) return;
      el.scrollLeft = el.scrollWidth;
      autoScrolledRef.current = true;
    };

    const frame = requestAnimationFrame(scrollToLatest);
    const timer = window.setTimeout(scrollToLatest, 900);
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scrollToLatest);
    if (observer && el.firstElementChild) observer.observe(el.firstElementChild);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [year]);

  return (
    <section
      id="github"
      className="relative overflow-hidden border-t border-border/50 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading title="Live GitHub Contributions">
          <p>
            Daily commit and repository activity synced from{' '}
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-soft underline decoration-primary-soft/30 underline-offset-4 transition-colors hover:text-text-primary hover:decoration-text-secondary"
            >
              @{GITHUB_USERNAME}
            </a>
            .
          </p>
        </SectionHeading>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative border border-border/70 bg-bg-card/50 shadow-[0_32px_80px_-52px_rgba(0,0,0,0.9)]"
        >
          {/* Card header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-7">
            <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-text-secondary">
              <GithubIcon width={14} height={14} />
              Contribution Activity
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter contributions by year"
                className="inline-flex items-center border border-border/70 bg-bg-primary/50 p-1"
              >
                {yearOptions.map((optionYear) => {
                  const active = year === optionYear;
                  return (
                    <button
                      key={optionYear}
                      type="button"
                      onClick={() => setYear(optionYear)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                        active
                          ? 'bg-primary text-white'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {optionYear}
                    </button>
                  );
                })}
              </div>

              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-text-secondary transition-colors hover:border-primary/60 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                View Profile
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Calendar body */}
          <div className="px-5 py-7 sm:px-7 sm:py-9">
            <div
              ref={calendarScrollRef}
              className="flex min-h-[168px] items-center overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,transparent,black_2.5rem)] xl:justify-center xl:[mask-image:none]"
            >
              <div className="text-text-primary">
                <GitHubCalendar
                  username={GITHUB_USERNAME}
                  year={year}
                  colorScheme={isMinimalist ? 'light' : 'dark'}
                  theme={
                    isMinimalist
                      ? { light: ['#e0dedb', '#d6d3d1', '#a8a29e', '#57534e', '#1c1917'] }
                      : { dark: ['#3a2747', '#6d28d9', '#8b5cf6', '#a78bfa', '#e9d5ff'] }
                  }
                  blockSize={14}
                  blockMargin={4}
                  blockRadius={7}
                  fontSize={12}
                  showWeekdayLabels={['mon', 'wed', 'fri']}
                  renderBlock={(block, activity) =>
                    styleNodeBlock(block, activity.level, isMinimalist)
                  }
                  renderColorLegend={(block, level) =>
                    styleNodeBlock(block, level, isMinimalist)
                  }
                  tooltips={{
                    activity: {
                      text: (activity) => {
                        const label = activity.count === 1 ? 'contribution' : 'contributions';
                        const countText = activity.count === 0 ? 'No' : String(activity.count);
                        return `${countText} ${label} on ${formatActivityDate(activity.date)}`;
                      },
                    },
                  }}
                  errorMessage="Couldn't load contributions right now — try again later."
                />
              </div>
            </div>

            <p className="mt-3 text-center text-[10px] tracking-wide text-text-secondary xl:hidden">
              Scroll horizontally to view the full calendar
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default GitHubContributions;
