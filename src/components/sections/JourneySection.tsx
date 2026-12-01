'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { journeyContent } from '@/data/journey';
import type { JourneyFilterId } from '@/data/types';
import { SectionShell } from '@/components/layout/SectionShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { GlowEffect } from '@/components/core/glow-effect';
import { cn } from '@/lib/cn';
import {
  gsap,
  registerGsapPlugins,
  ScrollTrigger,
  useGSAP,
} from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const spineProgressRef = useRef<HTMLDivElement>(null);

  const [activeFilter, setActiveFilter] = useState<JourneyFilterId>('all');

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

  // Scroll-scrubbed vertical cyan timeline spine
  useGSAP(
    () => {
      registerGsapPlugins();
      if (prefersReducedMotion()) return;

      const timelineEl = timelineRef.current;
      const progressEl = spineProgressRef.current;
      if (!timelineEl || !progressEl) return;

      gsap.fromTo(
        progressEl,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineEl,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.4,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  // Recalculate ScrollTrigger bounds whenever a filter changes list height
  useEffect(() => {
    registerGsapPlugins();
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [activeFilter]);

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-labelledby="journey-heading"
      className="relative z-20 scroll-mt-24 border-t border-[rgba(250,250,250,0.08)] bg-bg py-20 md:py-28 lg:py-32"
    >
      <SectionShell>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          {/* Left Sticky Rail: Header + Lime Active Category Filters */}
          <div
            data-reveal
            className="min-w-0 self-start lg:sticky lg:top-28"
          >
            <SectionHeader
              id="journey-heading"
              eyebrow={journeyContent.eyebrow}
              title={journeyContent.title}
              description={journeyContent.description}
            />

            {/* Filter Pills */}
            <div
              role="group"
              aria-label="Filter journey milestones by category"
              className="mt-8 flex flex-wrap gap-2"
            >
              {journeyContent.filters.map((filter) => {
                const isActive = activeFilter === filter.id;
                const count = counts[filter.id];

                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(filter.id)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-xs tracking-[0.06em] transition-colors duration-150',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                      isActive
                        ? 'border-primary bg-primary font-medium text-bg'
                        : 'border-[rgba(250,250,250,0.08)] bg-surface text-muted hover:border-[rgba(229,229,229,0.24)] hover:text-text'
                    )}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={cn(
                        'tabular-nums text-[11px]',
                        isActive ? 'text-bg/80' : 'text-muted/70'
                      )}
                    >
                      {String(count).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Compact status readout */}
            <div className="mt-8 border-t border-[rgba(250,250,250,0.08)] pt-5">
              <p
                aria-live="polite"
                className="font-mono text-[11px] tracking-[0.1em] text-muted uppercase tabular-nums"
              >
                Showing {String(filteredMilestones.length).padStart(2, '0')} of{' '}
                {String(journeyContent.milestones.length).padStart(2, '0')}{' '}
                logged entries · 2024 — 2026
              </p>
            </div>
          </div>

          {/* Right Column: Vertical Timeline Spine + Milestone Cards */}
          <div ref={timelineRef} className="relative min-w-0">
            {/* Static subtle rail */}
            <div
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[7px] w-px bg-[rgba(250,250,250,0.10)] sm:left-[9px]"
            />

            {/* Scroll-drawn cyan progress line */}
            <div
              ref={spineProgressRef}
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[7px] w-px bg-security will-change-transform motion-reduce:scale-y-100 sm:left-[9px]"
            />

            <ol className="space-y-6 sm:space-y-7">
              {filteredMilestones.map((item) => (
                <li
                  key={item.id}
                  className="relative pl-7 sm:pl-9"
                >
                  {/* Timeline node marker */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-6 left-0 flex h-[15px] w-[15px] items-center justify-center rounded-full border bg-bg sm:h-[19px] sm:w-[19px]',
                      item.current
                        ? 'border-security shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                        : 'border-[rgba(34,211,238,0.45)]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2',
                        item.current ? 'bg-security' : 'bg-security/70'
                      )}
                    />
                  </span>

                  {/* Outline-only Glow Wrapper: 1px perimeter + soft outer aura around opaque #171717 card */}
                  <div className="group relative rounded-xl p-[1px]">
                    <GlowEffect
                      colors={['#22D3EE', '#C6F432', '#22D3EE', '#C6F432']}
                      mode="rotate"
                      blur="soft"
                      duration={8}
                      className={cn(
                        'rounded-xl transition-opacity duration-300',
                        item.current
                          ? 'opacity-70 group-hover:opacity-100'
                          : 'opacity-20 group-hover:opacity-95'
                      )}
                    />

                    <article className="relative z-10 rounded-[11px] border border-[rgba(250,250,250,0.08)] bg-surface p-5 transition-colors duration-200 group-hover:border-transparent sm:p-6">
                      {/* Top metadata row: Date + Category Badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <time className="font-mono text-xs font-medium tracking-[0.1em] text-security uppercase">
                          {item.date}
                        </time>

                        <span className="rounded border border-[rgba(34,211,238,0.30)] bg-[rgba(34,211,238,0.12)] px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.1em] text-security uppercase">
                          {item.badge}
                        </span>
                      </div>

                      {/* Title & Organization */}
                      <h3 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.02em] text-text sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs tracking-[0.04em] text-accent/85">
                        {item.organization}
                      </p>

                      {/* Concise summary */}
                      <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                        {item.summary}
                      </p>

                      {/* Optional execution bullets */}
                      {item.highlights && item.highlights.length > 0 ? (
                        <ul className="mt-3.5 space-y-2 border-t border-[rgba(250,250,250,0.06)] pt-3.5">
                          {item.highlights.map((bullet, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-security"
                              />
                              <span className="max-w-[58ch]">{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {/* Tech / Skill chips */}
                      {item.tags && item.tags.length > 0 ? (
                        <ul
                          aria-label="Technologies and focus areas"
                          className="mt-4 flex flex-wrap gap-1.5"
                        >
                          {item.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded border border-[rgba(250,250,250,0.08)] bg-bg px-2.5 py-0.5 font-mono text-[11px] tracking-[0.04em] text-accent/85"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}