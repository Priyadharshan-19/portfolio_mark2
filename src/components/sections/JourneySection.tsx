'use client';

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { journeyContent } from '@/data/journey';
import type { JourneyFilterId } from '@/data/types';
import { SectionShell } from '@/components/layout/SectionShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { GlowEffect } from '@/components/core/glow-effect';
import { cn } from '@/lib/cn';
import { registerGsapPlugins, ScrollTrigger } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';

/* -------------------------------------------------------------------------- */
/*  Constants & helpers                                                       */
/* -------------------------------------------------------------------------- */

type Milestone = (typeof journeyContent.milestones)[number];
type NodeState = 'past' | 'active' | 'future';
type YearGroup = { year: string; start: number; items: Milestone[] };

/** The card whose top has crossed this fraction of the viewport is "in focus". */
const READING_LINE = 0.4;
/** Matches `top-3 / bottom-3` on the spine elements (12px). */
const SPINE_INSET = 12;
/** Height of the frosted band that keeps cards from sliding under the navbar. */
const NAV_FADE_HEIGHT = 120;
const GLOW_COLORS = ['#22D3EE', '#C6F432', '#22D3EE', '#C6F432'];
const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

/** Fade + rise + de-blur on first view. `data-in="true"` is set by the observer. */
const REVEAL =
  'opacity-0 translate-y-4 blur-[4px] transition-[opacity,translate,transform,filter] duration-700 ease-out ' +
  'data-[in=true]:opacity-100 data-[in=true]:translate-y-0 data-[in=true]:blur-none ' +
  'motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:blur-none motion-reduce:transition-none';

const pad = (n: number) => String(n).padStart(2, '0');
const getYear = (date: string) => date.match(/20\d{2}/)?.[0] ?? '—';

const ALL_YEARS = journeyContent.milestones
  .map((m) => Number(getYear(m.date)))
  .filter((y) => Number.isFinite(y));
const YEAR_RANGE = `${Math.min(...ALL_YEARS)} — ${Math.max(...ALL_YEARS)}`;

/* -------------------------------------------------------------------------- */
/*  Small presentational pieces                                               */
/* -------------------------------------------------------------------------- */

function CategoryIcon({ category }: { category: JourneyFilterId }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (category) {
    case 'hackathons':
      return (
        <svg {...common}>
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'leadership':
      return (
        <svg {...common}>
          <path d="M4 22V4" />
          <path d="M4 4h13l-2.5 4L17 12H4" />
        </svg>
      );
    case 'internships':
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M22 10 12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5" />
        </svg>
      );
  }
}

function TimelineNode({ state }: { state: NodeState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-6 left-0 flex h-[15px] w-[15px] items-center justify-center rounded-full border bg-bg',
        'transition-[border-color,box-shadow] duration-500 sm:top-[26px] sm:h-[19px] sm:w-[19px]',
        state === 'active' &&
          'border-primary shadow-[0_0_14px_rgba(198,244,50,0.55)]',
        state === 'past' && 'border-[rgba(34,211,238,0.55)]',
        state === 'future' && 'border-[rgba(250,250,250,0.18)]'
      )}
    >
      {state === 'active' ? (
        <span className="absolute inset-0 rounded-full bg-primary/30 motion-safe:animate-ping" />
      ) : null}
      <span
        className={cn(
          'relative h-1.5 w-1.5 rounded-full transition-colors duration-500 sm:h-2 sm:w-2',
          state === 'active' && 'bg-primary',
          state === 'past' && 'bg-security/80',
          state === 'future' && 'bg-transparent'
        )}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Milestone card                                                            */
/* -------------------------------------------------------------------------- */

type JourneyCardProps = {
  item: Milestone;
  state: NodeState;
  expanded: boolean;
  reduced: boolean;
};

const JourneyCard = memo(function JourneyCard({
  item,
  state,
  expanded,
  reduced,
}: JourneyCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const isActive = state === 'active';

  // Cursor spotlight: write CSS vars straight to the DOM (no React state).
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      className="group/card relative"
    >
      {/* Active-state ambient glow (only mounted for the focused card) */}
      <AnimatePresence>
        {isActive && !reduced ? (
          <motion.div
            key="glow"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[2px] rounded-[14px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <GlowEffect
              mode="rotate"
              blur="soft"
              duration={7}
              colors={GLOW_COLORS}
              className="rounded-[14px]"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <article
        className={cn(
          'relative rounded-xl border p-5 transition-[background-color,border-color] duration-300 sm:p-6',
          isActive
            ? 'border-transparent bg-surface'
            : 'border-[rgba(250,250,250,0.08)] bg-surface/80 hover:border-[rgba(229,229,229,0.22)]'
        )}
      >
        {/* Cursor spotlight (surface) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[11px] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          style={{
            background:
              'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(198,244,50,0.07), transparent 65%)',
          }}
        />

        <div className="relative">
          {/* Row 1: category icon · date · badge */}
          <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-300',
                  isActive
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-[rgba(250,250,250,0.08)] bg-bg/60 text-muted'
                )}
              >
                <CategoryIcon category={item.category} />
              </span>
              <time className="truncate font-mono text-xs font-medium tracking-[0.1em] text-muted uppercase">
                {item.date}
              </time>
              {item.current ? (
                <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-px font-mono text-[10px] font-medium tracking-[0.12em] text-primary uppercase">
                  Now
                </span>
              ) : null}
            </div>

            <span className="shrink-0 rounded border border-[rgba(250,250,250,0.12)] bg-[rgba(250,250,250,0.04)] px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.1em] text-text/80 uppercase">
              {item.badge}
            </span>
          </div>

          {/* Glance tier: title + org + impact (always visible) */}
          <h4 className="mt-3 font-display text-lg font-semibold tracking-[-0.02em] text-text sm:text-xl">
            {item.title}
          </h4>
          <p
            className={cn(
              'mt-1 text-[13px] leading-snug text-muted',
              !expanded && 'truncate'
            )}
          >
            {item.organization}
          </p>

          {item.impact ? (
            <p className="mt-3 flex items-start gap-2 text-sm leading-snug font-medium text-text/85 sm:text-[0.9375rem]">
              <span
                aria-hidden="true"
                className={cn(
                  'font-mono transition-colors duration-300',
                  isActive ? 'text-primary' : 'text-muted'
                )}
              >
                →
              </span>
              <span>{item.impact}</span>
            </p>
          ) : null}

          {/* Detail tier: expands when the card is in focus */}
          <div
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none',
              EASE_OUT,
              expanded
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            )}
          >
            <div data-detail className="min-h-0 overflow-hidden">
              <div className="mt-4 border-t border-[rgba(250,250,250,0.08)] pt-4">
                <p className="max-w-[62ch] text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                  {item.summary}
                </p>

                {item.highlights && item.highlights.length > 0 ? (
                  <ul className="mt-3.5 space-y-2">
                    {item.highlights.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted/60"
                        />
                        <span className="max-w-[58ch]">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {item.tags && item.tags.length > 0 ? (
                  <ul
                    aria-label="Technologies and focus areas"
                    className="mt-4 flex flex-wrap gap-1.5"
                  >
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded border border-[rgba(250,250,250,0.08)] bg-bg/80 px-2.5 py-0.5 font-mono text-[11px] tracking-[0.04em] text-muted"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Cursor spotlight (border ring) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl p-px opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background:
            'radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), rgba(34,211,238,0.6), transparent 70%)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
        }}
      />
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cometRef = useRef<HTMLDivElement>(null);
  const navFadeRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const reducedRef = useRef(false);

  const [activeFilter, setActiveFilter] = useState<JourneyFilterId>('all');
  const [passedIndex, setPassedIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  const filteredMilestones = useMemo(() => {
    if (activeFilter === 'all') return journeyContent.milestones;
    return journeyContent.milestones.filter(
      (item) => item.category === activeFilter
    );
  }, [activeFilter]);

  const counts = useMemo(() => {
    const map: Record<JourneyFilterId, number> = {
      all: journeyContent.milestones.length,
      hackathons: 0,
      leadership: 0,
      internships: 0,
      credentials: 0,
    };
    for (const item of journeyContent.milestones) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  // Group consecutive entries by year, remembering each group's flat start index.
  const groups = useMemo<YearGroup[]>(() => {
    const out: YearGroup[] = [];
    let offset = 0;
    for (const item of filteredMilestones) {
      const year = getYear(item.date);
      const last = out[out.length - 1];
      if (last && last.year === year) {
        last.items.push(item);
      } else {
        out.push({ year, start: offset, items: [item] });
      }
      offset += 1;
    }
    return out;
  }, [filteredMilestones]);

  const total = filteredMilestones.length;
  const focusIndex = Math.min(Math.max(passedIndex, 0), Math.max(total - 1, 0));
  const focusItem = filteredMilestones[focusIndex];
  const activeYear = focusItem ? getYear(focusItem.date) : groups[0]?.year;

  /* ---- reduced motion ---------------------------------------------------- */
  useEffect(() => {
    const value = prefersReducedMotion();
    reducedRef.current = value;
    setReduced(value);
  }, []);

  /* ---- scroll sync: comet spine + focus detection ------------------------ */
  const update = useCallback(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    const line = window.innerHeight * READING_LINE;
    const rect = timeline.getBoundingClientRect();

    // Frosted fade under the fixed navbar, only while this section is up there.
    const sectionRect = sectionRef.current?.getBoundingClientRect();
    if (navFadeRef.current && sectionRect) {
      navFadeRef.current.style.opacity =
        sectionRect.top < NAV_FADE_HEIGHT && sectionRect.bottom > 40 ? '1' : '0';
    }

    // Spine: fill + comet head follow the reading line.
    const spineTop = rect.top + SPINE_INSET;
    const spineHeight = Math.max(rect.height - SPINE_INSET * 2, 1);
    const y = Math.min(Math.max(line - spineTop, 0), spineHeight);

    if (fillRef.current) {
      fillRef.current.style.transform = `scaleY(${y / spineHeight})`;
    }
    if (cometRef.current) {
      cometRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      cometRef.current.style.opacity =
        !reducedRef.current && y > 0 && y < spineHeight ? '1' : '0';
    }

    // Focus: last card whose top edge has crossed the reading line.
    let passed = -1;
    const items = itemRefs.current;
    for (let i = 0; i < items.length; i += 1) {
      const el = items[i];
      if (!el) continue;
      if (el.getBoundingClientRect().top <= line) passed = i;
      else break;
    }
    setPassedIndex((prev) => (prev === passed ? prev : passed));
  }, []);

  useEffect(() => {
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    // Card expand/collapse changes the timeline height without a scroll event.
    const observer = new ResizeObserver(schedule);
    if (timelineRef.current) observer.observe(timelineRef.current);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, [update, activeFilter]);

  /* ---- staggered entrance reveal ---------------------------------------- */
  useEffect(() => {
    const root = timelineRef.current;
    if (!root) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reveal-item]')
    );

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.setAttribute('data-in', 'true'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = `${n * 80}ms`;
          n += 1;
          el.setAttribute('data-in', 'true');
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [activeFilter]);

  /* ---- keep other ScrollTriggers on the page honest ---------------------- */
  useEffect(() => {
    registerGsapPlugins();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => window.clearTimeout(id);
  }, [focusIndex, activeFilter]);

  /* ---- interactions ------------------------------------------------------ */
  const handleFilter = (id: JourneyFilterId) => {
    if (id === activeFilter) return;
    setActiveFilter(id);

    // If the reader is deep in the list, bring them back to the top of it.
    const timeline = timelineRef.current;
    if (timeline && timeline.getBoundingClientRect().top < 0) {
      window.scrollTo({
        top: timeline.getBoundingClientRect().top + window.scrollY - 140,
        behavior: 'auto',
      });
    }
  };

  const jumpToYear = (year: string) => {
    const el = document.getElementById(`journey-year-${year}`);
    if (!el) return;

    // Jumping downward collapses the currently open card above the target,
    // which pulls the target up. Pre-compensate so we land where intended.
    let shrink = 0;
    const activeLi = itemRefs.current[focusIndex];
    if (
      !reducedRef.current &&
      activeLi &&
      el.compareDocumentPosition(activeLi) & Node.DOCUMENT_POSITION_PRECEDING
    ) {
      shrink =
        activeLi.querySelector<HTMLElement>('[data-detail]')?.scrollHeight ?? 0;
    }

    const top =
      el.getBoundingClientRect().top +
      window.scrollY -
      window.innerHeight * 0.2 -
      shrink;

    window.scrollTo({
      top,
      behavior: reducedRef.current ? 'auto' : 'smooth',
    });
  };

  const progress = total > 0 ? (focusIndex + 1) / total : 0;

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-labelledby="journey-heading"
      className="relative z-20 scroll-mt-24 border-t border-[rgba(250,250,250,0.08)] bg-bg py-20 md:py-28 lg:py-32"
    >
      {/* Frosted band under the fixed navbar so cards never show through it */}
      <div
        ref={navFadeRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 opacity-0 transition-opacity duration-200"
        style={{
          height: NAV_FADE_HEIGHT,
          background:
            'linear-gradient(to bottom, rgba(10,10,10,0.94) 0%, rgba(10,10,10,0.82) 65%, rgba(10,10,10,0) 100%)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          maskImage: 'linear-gradient(to bottom, #000 68%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 68%, transparent 100%)',
        }}
      />

      <SectionShell>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          {/* ------------------------- Left rail ------------------------- */}
          <div
            data-reveal
            className="min-w-0 self-start lg:[@media(min-height:800px)]:sticky lg:[@media(min-height:800px)]:top-28"
          >
            <SectionHeader
              id="journey-heading"
              eyebrow={journeyContent.eyebrow}
              title={journeyContent.title}
              description={journeyContent.description}
            />

            {/* Filters: vertical list with aligned counts (desktop) */}
            <div
              role="group"
              aria-label="Filter journey milestones by category"
              className="mt-8 hidden lg:block"
            >
              <ul className="space-y-1">
                {journeyContent.filters.map((filter) => {
                  const isActive = activeFilter === filter.id;
                  return (
                    <li key={filter.id}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleFilter(filter.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-md border px-3.5 py-2 font-mono text-xs tracking-[0.06em] transition-colors duration-150',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                          isActive
                            ? 'border-primary bg-primary font-medium text-bg'
                            : 'border-transparent text-muted hover:border-[rgba(229,229,229,0.18)] hover:text-text'
                        )}
                      >
                        <span>{filter.label}</span>
                        <span
                          className={cn(
                            'tabular-nums text-[11px]',
                            isActive ? 'text-bg/80' : 'text-muted/70'
                          )}
                        >
                          {pad(counts[filter.id])}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Live position + year scrubber (desktop) */}
            <div className="mt-8 hidden border-t border-[rgba(250,250,250,0.08)] pt-5 lg:block">
              <div className="flex items-baseline justify-between font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums">
                <span className="text-muted">Entry</span>
                <span className="text-muted">
                  <span className="text-primary">{pad(focusIndex + 1)}</span> /{' '}
                  {pad(total)}
                </span>
              </div>

              <div className="mt-3 h-[2px] w-full bg-[rgba(250,250,250,0.10)]">
                <div
                  className="h-full origin-left bg-primary transition-transform duration-300"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>

              <div
                role="group"
                aria-label="Jump to year"
                className="mt-4 flex flex-wrap gap-1.5"
              >
                {groups.map((group) => {
                  const isYear = group.year === activeYear;
                  return (
                    <button
                      key={group.year}
                      type="button"
                      aria-current={isYear ? 'true' : undefined}
                      onClick={() => jumpToYear(group.year)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs tracking-[0.06em] tabular-nums transition-colors duration-150',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                        isYear
                          ? 'border-primary/50 text-primary'
                          : 'border-[rgba(250,250,250,0.08)] text-muted hover:border-[rgba(229,229,229,0.24)] hover:text-text'
                      )}
                    >
                      {group.year}
                      <span className="text-[10px] opacity-70">
                        {pad(group.items.length)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 font-mono text-[11px] tracking-[0.1em] text-muted/80 uppercase tabular-nums">
                Showing {pad(total)} of {pad(journeyContent.milestones.length)}{' '}
                entries · {YEAR_RANGE}
              </p>
              <p className="sr-only" aria-live="polite">
                Showing {total} of {journeyContent.milestones.length} entries
              </p>
            </div>
          </div>

          {/* --------------------- Right: timeline ----------------------- */}
          <div className="min-w-0">
            {/* Sticky filter + progress bar (mobile / tablet) */}
            <div className="sticky top-20 z-30 mb-6 flex items-center gap-3 border-b border-[rgba(250,250,250,0.08)] bg-bg/85 py-3 backdrop-blur-md lg:hidden">
              <div
                role="group"
                aria-label="Filter journey milestones by category"
                className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {journeyContent.filters.map((filter) => {
                  const isActive = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleFilter(filter.id)}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs tracking-[0.06em] transition-colors duration-150',
                        isActive
                          ? 'border-primary bg-primary font-medium text-bg'
                          : 'border-[rgba(250,250,250,0.08)] bg-surface text-muted'
                      )}
                    >
                      {filter.label}
                      <span
                        className={cn(
                          'tabular-nums text-[11px]',
                          isActive ? 'text-bg/80' : 'text-muted/70'
                        )}
                      >
                        {pad(counts[filter.id])}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="shrink-0 font-mono text-[11px] tracking-[0.08em] text-muted tabular-nums">
                <span className="text-primary">{pad(focusIndex + 1)}</span>/
                {pad(total)}
              </span>
            </div>

            <div
              ref={timelineRef}
              className="relative"
              style={{ overflowAnchor: 'none' }}
            >
              {/* Static rail */}
              <div
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-[7px] w-px bg-[rgba(250,250,250,0.10)] sm:left-[9px]"
              />

              {/* Scroll-drawn trail */}
              <div
                ref={fillRef}
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-[7px] w-px origin-top will-change-transform sm:left-[9px]"
                style={{
                  transform: 'scaleY(0)',
                  background:
                    'linear-gradient(to bottom, rgba(34,211,238,0.12), #22D3EE)',
                }}
              />

              {/* Comet head */}
              <div
                ref={cometRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-[7.5px] opacity-0 transition-opacity duration-300 will-change-transform sm:left-[9.5px]"
              >
                <span className="absolute top-0 left-0 block h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-security shadow-[0_0_14px_4px_rgba(34,211,238,0.65)]" />
              </div>

              {/* Re-keyed on filter change so entries replay their entrance */}
              <ol key={activeFilter} className="space-y-10 sm:space-y-12">
                {groups.map((group) => (
                  <li
                    key={group.year}
                    id={`journey-year-${group.year}`}
                    className="scroll-mt-32"
                  >
                    {/* Year header */}
                    <div
                      data-reveal-item
                      className={cn(
                        'flex items-center gap-4 pb-5 pl-7 sm:pl-9',
                        REVEAL
                      )}
                    >
                      <h3
                        className="font-display text-5xl leading-none font-semibold tracking-[-0.04em] text-transparent sm:text-6xl"
                        style={{
                          WebkitTextStroke: '1px rgba(250,250,250,0.30)',
                        }}
                      >
                        {group.year}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 bg-[rgba(250,250,250,0.08)]"
                      />
                      <span className="font-mono text-[11px] tracking-[0.1em] text-muted uppercase tabular-nums">
                        {pad(group.items.length)}{' '}
                        {group.items.length === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>

                    <ol className="space-y-4 sm:space-y-5">
                      {group.items.map((item, i) => {
                        const idx = group.start + i;
                        const state: NodeState =
                          idx < focusIndex
                            ? 'past'
                            : idx === focusIndex
                              ? 'active'
                              : 'future';

                        return (
                          <li
                            key={item.id}
                            ref={(el) => {
                              itemRefs.current[idx] = el;
                            }}
                            data-reveal-item
                            aria-current={state === 'active' ? 'true' : undefined}
                            className={cn('relative pl-7 sm:pl-9', REVEAL)}
                          >
                            <TimelineNode state={state} />
                            <JourneyCard
                              item={item}
                              state={state}
                              expanded={reduced || state === 'active'}
                              reduced={reduced}
                            />
                          </li>
                        );
                      })}
                    </ol>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}