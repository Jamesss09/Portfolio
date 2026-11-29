import { cloneElement, useMemo, useState, type ComponentProps, type ReactElement } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GitHubCalendar } from 'react-github-calendar';
import { GithubIcon } from './SocialIcons';
import SectionHeading from './ui/SectionHeading';
import { useTheme } from '../hooks/useTheme';
import { links } from '../../shared/portfolio';

const GITHUB_USERNAME = links.githubHandle;

type BlockElement = Parameters<NonNullable<ComponentProps<typeof GitHubCalendar>['renderBlock']>>[0];

const SCALE_BY_LEVEL = [0.48, 0.68, 0.82, 0.94, 1.06] as const;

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

  const yearOptions = useMemo<number[]>(
    () => [currentYear, currentYear - 1],
    [currentYear],
  );

  return (
    <section id="github" className="relative overflow-hidden bg-bg-primary/75 px-6 py-20">
      {!isMinimalist && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl"
        />
      )}

      <div className="relative mx-auto max-w-5xl">
        <SectionHeading
          title="Live GitHub Contributions"
          icon={<GithubIcon width={30} height={30} className="text-primary-light" />}
        >
          <p className="mx-auto max-w-xl text-sm font-light leading-relaxed text-text-secondary sm:text-base">
            Daily commit and repository activity synced from{' '}
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-soft transition-colors hover:text-primary-light"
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
          transition={{ duration: 0.6, delay: 0.15 }}
          className="rounded-2xl border border-border bg-bg-card/90 shadow-xl backdrop-blur"
        >
          {/* Card header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
              Contribution Activity
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter contributions by year"
                className="inline-flex items-center rounded-lg border border-border bg-bg-primary/60 p-1"
              >
                {yearOptions.map((optionYear) => {
                  const active = year === optionYear;
                  return (
                    <button
                      key={optionYear}
                      type="button"
                      onClick={() => setYear(optionYear)}
                      aria-pressed={active}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${
                        active
                          ? 'bg-primary text-white shadow-sm'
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-primary/60 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                View Profile
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Calendar body */}
          <div className="px-5 py-6 sm:px-7 sm:py-8">
            <div className="flex min-h-[168px] items-center overflow-x-auto pb-1 md:justify-center">
              <div className="text-text-primary">
                <GitHubCalendar
                  username={GITHUB_USERNAME}
                  year={year}
                  colorScheme={isMinimalist ? 'light' : 'dark'}
                  theme={
                    isMinimalist
                      ? { light: ['#f5f5f4', '#d6d3d1', '#a8a29e', '#57534e', '#1c1917'] }
                      : { dark: ['#2a1740', '#6d28d9', '#8b5cf6', '#a78bfa', '#e9d5ff'] }
                  }
                  blockSize={12}
                  blockMargin={4}
                  blockRadius={6}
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

            <p className="mt-3 text-center text-[11px] text-text-secondary/75 md:hidden">
              Scroll horizontally to view the full calendar
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default GitHubContributions;