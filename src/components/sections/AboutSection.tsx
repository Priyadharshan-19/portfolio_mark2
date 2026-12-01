'use client';

import { useRef } from 'react';
import { aboutContent } from '@/data/about';
import { SectionShell } from '@/components/layout/SectionShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { BlurHighlight } from '@/components/ui/BlurHighlight';
import { FieldShowcase } from '@/components/about/FieldShowcase';
import { gsap, registerGsapPlugins, useGSAP } from '@/lib/gsap';
import { MOTION, prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/cn';

/** Scannable proof points, taken from the narrative copy. */
const KEY_FACTS = [
  { value: '150+', label: 'Participants on live platforms' },
  { value: 'Full-Stack', label: 'React, Node.js, Flask' },
  { value: 'AppSec', label: 'Auth, validation, access control' },
] as const;

/** Removes the highlight glow so emphasised phrases stay crisp. */
const NO_GLOW = '[&_*]:![text-shadow:none]';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from('[data-about-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: MOTION.ease.out,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative scroll-mt-24 border-t border-[rgba(250,250,250,0.08)] bg-bg py-20 md:py-28 lg:py-32"
    >
      <SectionShell>
        <div data-about-reveal>
          <SectionHeader
            id="about-heading"
            eyebrow={aboutContent.eyebrow}
            title={aboutContent.title}
          />
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:mt-14 lg:grid-cols-2 lg:gap-16 xl:gap-20">
          {/* Left: narrative, key facts, pillars */}
          <div className="min-w-0">
            <div className="space-y-5">
              {aboutContent.paragraphs.map((text, index) => (
                <BlurHighlight
                  key={index}
                  text={text}
                  delay={index * 500}
                  className={cn(
                    'max-w-[58ch] text-pretty',
                    NO_GLOW,
                    index === 0
                      ? 'text-lg leading-[1.7] text-[#D4D4D4] md:text-[1.1875rem]'
                      : 'text-base leading-[1.75] text-muted md:text-[1.0625rem]'
                  )}
                />
              ))}
            </div>

            <dl
              data-about-reveal
              className="mt-10 grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0 divide-[rgba(250,250,250,0.08)] rounded-xl border border-[rgba(250,250,250,0.08)] bg-surface"
            >
              {KEY_FACTS.map((fact) => (
                <div
                  key={fact.value}
                  className="flex min-w-0 flex-col-reverse justify-end gap-1.5 px-4 py-4 xl:px-5"
                >
                  <dt className="text-xs leading-snug text-muted sm:text-[13px]">
                    {fact.label}
                  </dt>
                  <dd className="font-display whitespace-nowrap text-xl font-semibold leading-none tracking-[-0.02em] text-primary tabular-nums xl:text-2xl">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <ol className="mt-10 divide-y divide-[rgba(250,250,250,0.08)] border-y border-[rgba(250,250,250,0.08)]">
              {aboutContent.pillars.map((pillar) => (
                <li
                  key={pillar.index}
                  data-about-reveal
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3 py-7"
                >
                  <span className="font-mono text-[13px] font-medium tracking-[0.08em] text-security tabular-nums">
                    {pillar.index}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-text">
                      {pillar.title}
                    </h3>
                    <BlurHighlight
                      text={pillar.summary}
                      stagger={18}
                      className={cn(
                        'mt-2.5 max-w-[54ch] text-pretty text-[15px] leading-[1.7] text-muted',
                        NO_GLOW
                      )}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: sticky showcase (stays below the floating navbar) */}
          <div
            data-about-reveal
            className="min-w-0 lg:sticky lg:top-28"
          >
            <FieldShowcase
              galleryLabel={aboutContent.galleryLabel}
              photos={aboutContent.photos}
            />
          </div>
        </div>
      </SectionShell>
    </section>
  );
}