"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import heroPhoto from "../../assets/james-hero.webp";
import { identity, profile } from "../../../shared/portfolio";

interface HeroProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** Extra content rendered inside the hero (e.g. the Jamelet mascot). */
  children?: ReactNode;
}

const opportunityRows = [
  { label: "Location", value: profile.location },
  { label: "Focus", value: identity.currentFocus },
  { label: "Open to", value: profile.openTo },
  { label: "Status", value: profile.statusBadge, withDot: true },
];

/** True only on devices with a real hover pointer — gates mouseEnter so
 *  touch taps don't get a phantom hover swap before the click swap. */
function useHoverCapable() {
  const [canHover, setCanHover] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onChange = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return canHover;
}

/** Natural ease-out curve for the swap; instant when reduced motion wins. */
const SWAP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SWAP_DURATION = 0.55;
/** Ignores a second trigger inside the animation window so a hover
 *  immediately followed by its click (same intent) swaps only once. */
const SWAP_LOCK_MS = 600;

const cardFocusRing =
  "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary";

/** Fine corner marks that make the plates read as framed prints. */
const PlateCorner = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={`pointer-events-none absolute size-4 border-primary-soft/45 ${className}`}
  />
);

export function Hero({
  eyebrow = "Innovate Without Limits",
  title,
  subtitle,
  ctaLabel = "Explore Now",
  ctaHref = "#",
  children,
}: HeroProps) {
  // Single shared state: false = photo in front / card behind,
  // true = card in front / photo behind.
  const [swapped, setSwapped] = useState(false);
  const reduceMotion = useReducedMotion();
  const canHover = useHoverCapable();
  const lastToggle = useRef(0);

  const requestToggle = useCallback(() => {
    const now = Date.now();
    if (!reduceMotion && now - lastToggle.current < SWAP_LOCK_MS) return;
    lastToggle.current = now;
    setSwapped((s) => !s);
  }, [reduceMotion]);

  // Attached to the wrapper (not each card) so sliding the pointer between
  // the two cards can't retrigger mid-animation. Touch devices are gated
  // out via canHover — taps use onClick only.
  const handleContainerMouseEnter = useCallback(() => {
    if (!canHover) return;
    requestToggle();
  }, [canHover, requestToggle]);

  const handleCardKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        requestToggle();
      }
    },
    [requestToggle]
  );

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: SWAP_DURATION, ease: SWAP_EASE };

  return (
    <section
      id="hero"
      className="relative mx-auto flex min-h-[calc(100vh-64px)] w-full max-w-7xl items-center px-6 pb-24 pt-24 md:px-10 md:pt-28 lg:pt-32"
    >
      <div className="grid w-full items-center gap-14 md:grid-cols-[1.05fr_0.95fr] md:gap-12 lg:gap-20">
        {/* ——— Editorial copy ——— */}
        <div>
          <h1
            className="animate-fade-in font-display text-[clamp(3.45rem,7.2vw,6.5rem)] font-medium leading-[0.92] tracking-[-0.02em] text-text-primary opacity-0"
            style={{ animationDelay: "80ms" }}
          >
            {title}
          </h1>

          <p
            className="animate-fade-in mt-7 max-w-md text-base font-light leading-relaxed text-text-secondary opacity-0 md:text-lg"
            style={{ animationDelay: "220ms" }}
          >
            {subtitle}
          </p>

          <div
            aria-hidden
            className="animate-fade-in mt-8 h-px w-full max-w-md bg-border/80 opacity-0"
            style={{ animationDelay: "300ms" }}
          />

          {ctaLabel && (
            <div
              className="animate-fade-in mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 opacity-0"
              style={{ animationDelay: "380ms" }}
            >
              <a
                href={ctaHref}
                className="group inline-flex items-center gap-3 bg-text-primary px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bg-primary transition-colors duration-300 hover:bg-primary-soft"
              >
                {ctaLabel}
                <ArrowUpRight
                  size={14}
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-text-primary underline decoration-text-secondary/50 decoration-1 underline-offset-8 transition-colors hover:decoration-text-primary"
              >
                View Projects
                <ArrowDown
                  size={13}
                  aria-hidden
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>
            </div>
          )}

          <p
            className="animate-fade-in mt-10 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.26em] text-text-secondary opacity-0"
            style={{ animationDelay: "500ms" }}
          >
            <span
              aria-hidden
              className="inline-block size-1.5 rotate-45 bg-accent-gold"
            />
            Build Projects With Me
          </p>
        </div>

        {/* ——— Swappable photo + Opportunities deck (front/back) ——— */}
        <div className="animate-fade-in mx-auto w-full max-w-sm opacity-0 md:mx-0 md:ml-auto" style={{ animationDelay: "280ms" }}>
          {eyebrow && (
            <div className="mb-5 flex items-center justify-between gap-6 border-t border-border/70 pt-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-text-secondary">
                {eyebrow}
              </span>
              <span aria-hidden className="h-px flex-1 bg-border/70" />
            </div>
          )}

          <div
            role="button"
            tabIndex={0}
            aria-pressed={swapped}
            aria-label={
              swapped
                ? "Opportunities card is in front. Activate to bring the portrait forward."
                : "Portrait is in front. Activate to bring the Opportunities card forward."
            }
            title="Click to swap"
            onClick={requestToggle}
            onKeyDown={handleCardKeyDown}
            onMouseEnter={handleContainerMouseEnter}
            className={`${cardFocusRing} touch-manipulation select-none`}
          >
            {/* Grid stack: both cards share one slot, so the deck height
                stays fixed and the swap reads as front/back, never up/down. */}
            <div className="grid">
              {/* Photo card — starts in front */}
              <motion.div
                initial={false}
                animate={
                  swapped
                    ? { scale: 0.94, x: 20, y: 20 }
                    : { scale: 1, x: 0, y: 0 }
                }
                transition={transition}
                style={{ zIndex: swapped ? 1 : 2 }}
                className="col-start-1 row-start-1 w-full self-center"
              >
                <div className="relative">
                  <div
                    aria-hidden
                    className="absolute -right-3 -top-3 h-full w-full border border-border/70"
                  />
                  <div className="relative border border-border/80 bg-bg-card p-2">
                    <PlateCorner className="-left-px -top-px border-l border-t" />
                    <PlateCorner className="-bottom-px -right-px border-b border-r" />
                    {/* Fixed height + crop so the photo card matches the
                        Opportunities card's size instead of its tall 2:3 ratio.
                        object-top keeps the face in frame. */}
                    <img
                      src={heroPhoto}
                      alt="James Carl Enquig — portrait"
                      className="h-[320px] w-full object-cover object-top sm:h-[340px]"
                      loading="eager"
                      fetchPriority="high"
                      draggable={false}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Opportunities card — starts behind */}
              <motion.div
                initial={false}
                animate={
                  swapped
                    ? { scale: 1, x: 0, y: 0 }
                    : { scale: 0.94, x: 20, y: 20 }
                }
                transition={transition}
                style={{ zIndex: swapped ? 2 : 1 }}
                className="col-start-1 row-start-1 w-full self-center"
              >
                <div className="relative">
                  <div
                    aria-hidden
                    className="absolute -right-3 -top-3 h-full w-full border border-border/70"
                  />
                  <div className="relative border border-border/80 bg-bg-card p-7 sm:p-8">
                    <PlateCorner className="-left-px -top-px border-l border-t" />
                    <PlateCorner className="-bottom-px -right-px border-b border-r" />
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden
                        className="inline-block size-1.5 rotate-45 bg-accent-gold"
                      />
                      <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-text-secondary">
                        Open to Opportunities
                      </span>
                    </div>

                    <dl className="mt-6 divide-y divide-border/70">
                      {opportunityRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-baseline justify-between gap-6 py-3.5"
                        >
                          <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-text-secondary">
                            {row.label}
                          </dt>
                          <dd className="flex items-center gap-2 text-right text-sm font-light text-text-primary">
                            {'withDot' in row && row.withDot && (
                              <span
                                aria-hidden
                                className="inline-block size-1.5 rounded-full bg-accent-gold"
                              />
                            )}
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-border/60 pt-3 text-[10px] font-medium uppercase tracking-[0.25em] text-text-secondary">
            <span>{swapped ? "Open to Opportunities — 2026" : "Meet James — 2026"}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-primary-soft/70" />
          </div>
        </div>
      </div>

      {/* Bottom fade — uses theme bg so it blends in both vibrant + minimalist */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 [background:linear-gradient(to_top,var(--color-bg-primary)_8%,transparent)]"
      />

      {children}
    </section>
  );
}
