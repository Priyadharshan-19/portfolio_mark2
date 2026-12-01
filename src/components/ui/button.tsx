'use client';

import { useRef } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useLenis } from 'lenis/react';
import { heroContent } from '@/data/hero';
import { siteConfig } from '@/data/site';
import { HeroBackground } from '@/components/hero/HeroBackground';
import { SecurityScanDemo } from '@/components/hero/SecurityScanDemo';
import { SectionShell } from '@/components/layout/SectionShell';
import { Button } from '@/components/ui/PortfolioButton';
import { IconButton } from '@/components/ui/IconButton';
import { gsap, registerGsapPlugins, SplitText, useGSAP } from '@/lib/gsap';
import { resolveSafeLink } from '@/lib/links';
import { MOTION, prefersReducedMotion } from '@/lib/motion';

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  email: Mail,
} as const;

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      registerGsapPlugins();
      if (prefersReducedMotion()) return undefined;

      let splitInstance: SplitText | null = null;
      let cancelled = false;
      const ctx = gsap.context(() => {}, sectionRef);

      const startEntrance = () => {
        if (cancelled) return;

        ctx.add(() => {
          const tl = gsap.timeline({
            defaults: { ease: MOTION.ease.out },
          });

          // 1. Cyan mono eyebrow (0.18s -> 0.68s)
          tl.from(
            '[data-hero-eyebrow]',
            {
              y: 12,
              opacity: 0,
              duration: MOTION.duration.fast,
              clearProps: 'transform,opacity',
            },
            0.18
          );

          // 2. Headline reveal by lines via SplitText (0.32s -> 1.12s)
          if (headlineRef.current) {
            splitInstance = SplitText.create(headlineRef.current, {
              type: 'lines',
              linesClass: 'hero-split-line',
            });

            tl.from(
              splitInstance.lines,
              {
                y: 28,
                opacity: 0,
                duration: MOTION.duration.headline,
                stagger: MOTION.stagger.lines,
                ease: MOTION.ease.expo,
                clearProps: 'transform,opacity',
              },
              0.32
            );
          }

          // 3. Muted positioning paragraph (0.78s -> 1.38s)
          tl.from(
            '[data-hero-copy]',
            {
              y: 16,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.78
          );

          // 4. Primary CTA, Secondary CTA, Social icons (0.94s -> 1.54s)
          tl.from(
            '[data-hero-action]',
            {
              y: 14,
              opacity: 0,
              duration: 0.55,
              stagger: MOTION.stagger.tight,
              clearProps: 'transform,opacity',
            },
            0.94
          );

          // 5. Desktop security scan terminal visual (1.08s -> 1.78s)
          tl.from(
            '[data-hero-visual]',
            {
              y: 20,
              opacity: 0,
              duration: 0.7,
              clearProps: 'transform,opacity',
            },
            1.08
          );

          // Scroll-out: gentle fade and upward parallax on dedicated outer wrapper
          if (parallaxRef.current && sectionRef.current) {
            gsap.to(parallaxRef.current, {
              y: -56,
              opacity: 0.15,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }
        });
      };

      if (document.fonts?.ready) {
        document.fonts.ready.then(startEntrance, startEntrance);
      } else {
        startEntrance();
      }

      return () => {
        cancelled = true;
        ctx.revert();
        splitInstance?.revert();
      };
    },
    { scope: sectionRef }
  );

  const handleAnchorScroll = (href: string) => {
    const targetId = href.replace('#', '');
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    if (prefersReducedMotion() || !lenis) {
      const top = targetEl.getBoundingClientRect().top + window.scrollY + MOTION.navbarOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
      return;
    }

    lenis.scrollTo(targetEl, {
      offset: MOTION.navbarOffset,
      duration: 1.05,
    });
  };

  const resumeLink = resolveSafeLink(heroContent.secondaryCta.href);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-bg pt-28 pb-10 sm:pt-32 sm:pb-12 lg:pt-36"
    >
      {/* Background layer (GradientASCII Palette A on >=768px, static fallback on mobile/reduced-motion) */}
      <HeroBackground />

      {/* Foreground content inside dedicated parallax wrapper */}
      <div ref={parallaxRef} className="relative z-10 flex flex-1 flex-col justify-center">
        <SectionShell>
          {/* Eyebrow (Cyan mono label, generous spacing before headline) */}
          <div data-hero-eyebrow className="mb-6 flex items-center gap-2.5 sm:mb-7">
            <span className="font-mono text-xs font-medium text-security" aria-hidden="true">
              &gt;_
            </span>
            <p className="font-mono text-xs font-medium tracking-[0.12em] text-security uppercase sm:text-[13px]">
              {heroContent.eyebrow}
            </p>
          </div>

          {/* Primary Display Headline — Single H1 on page, Option A */}
          <h1
            id="hero-heading"
            ref={headlineRef}
            className="max-w-[18ch] font-display font-semibold tracking-[-0.03em] text-text"
            style={{
              fontSize: 'var(--text-hero)',
              lineHeight: 0.98,
            }}
          >
            {heroContent.headlineLines.map((line, lineIndex) => (
              <span key={lineIndex} className="block">
                {line.map((segment, segIndex) =>
                  segment.highlight ? (
                    <span key={segIndex} className="text-primary">
                      {segment.text}
                    </span>
                  ) : (
                    <span key={segIndex}>{segment.text}</span>
                  )
                )}
              </span>
            ))}
          </h1>

          {/* Lower Asymmetric Grid: Positioning + Actions (Left) & Desktop Scan Demo (Right) */}
          <div className="mt-8 grid grid-cols-1 items-end gap-10 sm:mt-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
            {/* Left column */}
            <div className="lg:col-span-7">
              <p
                data-hero-copy
                className="max-w-[54ch] text-base leading-[1.6] text-muted sm:text-[1.0625rem]"
              >
                {heroContent.positioning}
              </p>

              {/* CTA & Social Row — Resume (neutral accent) buffers Lime CTA from Cyan-hover icons */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div data-hero-action>
                    <Button
                      variant="primary"
                      href={heroContent.primaryCta.href}
                      onClick={(event) => {
                        event.preventDefault();
                        handleAnchorScroll(heroContent.primaryCta.href);
                      }}
                      className="w-full sm:w-auto"
                    >
                      <span>{heroContent.primaryCta.label}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>

                  <div data-hero-action>
                    <Button
                      variant="secondary"
                      href={resumeLink.href}
                      target={resumeLink.external ? '_blank' : undefined}
                      rel={resumeLink.external ? 'noopener noreferrer' : undefined}
                      title={
                        resumeLink.isPlaceholder
                          ? heroContent.secondaryCta.href
                          : 'Open resume PDF'
                      }
                      onClick={
                        resumeLink.isPlaceholder
                          ? (event) => {
                              event.preventDefault();
                              handleAnchorScroll('#contact');
                            }
                          : undefined
                      }
                      className="w-full sm:w-auto"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>{heroContent.secondaryCta.label}</span>
                    </Button>
                  </div>
                </div>

                {/* Neutral visual divider on >=640px */}
                <span
                  aria-hidden="true"
                  className="hidden h-6 w-px bg-[rgba(250,250,250,0.12)] sm:inline-block"
                />

                {/* Social Icon Buttons (neutral resting, cyan hover) */}
                <div className="flex items-center gap-2.5">
                  {siteConfig.socials.map((social) => {
                    const Icon = SOCIAL_ICONS[social.id];
                    const resolved = resolveSafeLink(social.value, social.isEmail);

                    return (
                      <div key={social.id} data-hero-action>
                        <IconButton
                          href={resolved.href}
                          label={social.label}
                          title={resolved.isPlaceholder ? social.value : social.label}
                          target={resolved.external ? '_blank' : undefined}
                          rel={resolved.external ? 'noopener noreferrer' : undefined}
                          onClick={
                            resolved.isPlaceholder
                              ? (event) => {
                                  event.preventDefault();
                                  handleAnchorScroll('#contact');
                                }
                              : undefined
                          }
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </IconButton>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right column — Desktop technical visual (1024px+ / 1440px+) */}
            <div data-hero-visual className="hidden lg:col-span-5 lg:block">
              <SecurityScanDemo />
            </div>
          </div>
        </SectionShell>
      </div>

      {/* Bottom scroll cue */}
      <div className="relative z-10 mt-10">
        <SectionShell>
          <a
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              handleAnchorScroll('#about');
            }}
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-security"
          >
            <ArrowDown className="h-3.5 w-3.5 text-security" aria-hidden="true" />
            <span>{heroContent.scrollPrompt}</span>
          </a>
        </SectionShell>
      </div>
    </section>
  );
}