'use client';

import dynamic from 'next/dynamic';
import { Fragment, useRef } from 'react';
import type { MouseEvent } from 'react';

import {
  ArrowDown,
  ArrowUpRight,
  FileText,
  Mail,
} from 'lucide-react';

import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useLenis } from 'lenis/react';

import { heroContent } from '@/data/hero';
import { siteConfig } from '@/data/site';

import { HeroBackground } from '@/components/hero/HeroBackground';

import { Button } from '@/components/ui/PortfolioButton';
import { IconButton } from '@/components/ui/IconButton';

import {
  gsap,
  registerGsapPlugins,
  useGSAP,
} from '@/lib/gsap';

import { resolveSafeLink } from '@/lib/links';
import { MOTION, prefersReducedMotion } from '@/lib/motion';

/* Portrait size: scales with screen height so the hero fits the first screen. */
const PORTRAIT_SIZE =
  'h-[320px] w-full sm:h-[420px] lg:h-[clamp(460px,60svh,680px)]';

const Portrait3D = dynamic(() => import('@/components/hero/Portrait3D'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className={PORTRAIT_SIZE} />,
});

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  email: Mail,
} as const;

const HERO_STATS = [
  { value: '5+', label: 'projects shipped' },
  { value: '3rd', label: 'year CSE' },
  { value: '3+', label: 'internships completed' },
];

const HERO_CHIPS = [
  { icon: '📍', label: 'Coimbatore' },
  { icon: '🟢', label: 'Open to internships' },
  { icon: '🎓', label: 'SNS Institutions' },
];

const HERO_TERMINAL = [
  { cmd: 'whoami', out: 'Priyadharshan' },
  { cmd: 'focus', out: 'Full-Stack · AI · Security' },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const scanStageRef = useRef<HTMLDivElement>(null);
  const scanBeamRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineOutlineRef = useRef<HTMLSpanElement>(null);
  const headlineSolidRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);

  const lenis = useLenis();

  useGSAP(
    () => {
      registerGsapPlugins();

      if (prefersReducedMotion()) return undefined;

      let cancelled = false;
      const ctx = gsap.context(() => {}, sectionRef);

      const startScanEntrance = () => {
        if (cancelled) return;

        const stage = scanStageRef.current;
        const beam = scanBeamRef.current;
        const headline = headlineRef.current;
        const outlineLayer = headlineOutlineRef.current;
        const solidLayer = headlineSolidRef.current;

        if (!stage || !beam || !headline || !outlineLayer || !solidLayer) return;

        const stageRect = stage.getBoundingClientRect();
        const headlineRect = headline.getBoundingClientRect();
        const copyRect = copyRef.current?.getBoundingClientRect();
        const actionsRect = actionsRef.current?.getBoundingClientRect();
        const visualRect = visualRef.current?.getBoundingClientRect();

        const headTop = Math.max(0, headlineRect.top - stageRect.top);
        const headHeight = Math.max(1, headlineRect.height);
        const headBottom = headTop + headHeight;

        const lowestTargetBottom = Math.max(
          headBottom,
          actionsRect ? actionsRect.bottom - stageRect.top : 0,
          visualRect && visualRect.height > 0
            ? visualRect.bottom - stageRect.top
            : 0
        );

        const startY = Math.max(0, headTop - 24);
        const endY = lowestTargetBottom + 16;
        const travel = Math.max(1, endY - startY);

        const scanStart = 0.22;
        const scanDuration = 1.24;

        const timeAt = (y: number) => {
          const progress = Math.min(1, Math.max(0, (y - startY) / travel));
          return scanStart + progress * scanDuration;
        };

        ctx.add(() => {
          gsap.set(outlineLayer, { opacity: 1 });
          gsap.set(solidLayer, {
            clipPath: `inset(-36px -36px ${Math.ceil(headHeight)}px -36px)`,
          });
          gsap.set(beam, { y: startY, opacity: 0 });

          const tl = gsap.timeline();

          tl.from(
            '[data-hero-eyebrow]',
            {
              y: 10,
              opacity: 0,
              duration: 0.38,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            0.08
          );

          tl.to(beam, { opacity: 1, duration: 0.12, ease: 'power2.out' }, scanStart);
          tl.to(
            beam,
            {
              y: endY,
              duration: scanDuration,
              ease: 'none',
            },
            scanStart
          );
          tl.to(
            beam,
            {
              opacity: 0,
              duration: 0.22,
              ease: 'power2.out',
            },
            scanStart + scanDuration - 0.04
          );

          const fillStart = timeAt(headTop);
          const fillEnd = timeAt(headBottom + 24);
          const fillDuration = Math.max(0.25, fillEnd - fillStart);

          tl.to(
            solidLayer,
            {
              clipPath: 'inset(-36px -36px -36px -36px)',
              duration: fillDuration,
              ease: 'none',
              clearProps: 'clipPath',
            },
            fillStart
          );

          tl.to(
            outlineLayer,
            {
              opacity: 0,
              duration: 0.2,
              ease: 'power2.out',
            },
            fillEnd - 0.04
          );

          if (copyRef.current && copyRect) {
            const copyTime = timeAt(copyRect.top - stageRect.top);
            tl.from(
              copyRef.current,
              {
                y: 12,
                opacity: 0,
                duration: 0.45,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              Math.max(0.55, copyTime - 0.06)
            );
          }

          if (actionsRef.current && actionsRect) {
            const actionsTime = timeAt(actionsRect.top - stageRect.top);
            tl.from(
              '[data-hero-action]',
              {
                y: 12,
                opacity: 0,
                duration: 0.42,
                stagger: 0.05,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              Math.max(0.72, actionsTime - 0.06)
            );
          }

          if (visualRef.current && visualRect && visualRect.height > 0) {
            const visualTop = visualRect.top - stageRect.top;
            tl.from(
              visualRef.current,
              {
                opacity: 0,
                duration: 0.55,
                ease: MOTION.ease.out,
                clearProps: 'opacity',
              },
              Math.max(0.32, timeAt(visualTop) - 0.14)
            );
          }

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
        document.fonts.ready.then(startScanEntrance, startScanEntrance);
      } else {
        startScanEntrance();
      }

      return () => {
        cancelled = true;
        ctx.revert();
      };
    },
    { scope: sectionRef }
  );

  const handleAnchorScroll = (href: string) => {
    const targetId = href.replace('#', '');
    const targetEl = document.getElementById(targetId);

    if (!targetEl) return;

    if (prefersReducedMotion() || !lenis) {
      const top =
        targetEl.getBoundingClientRect().top +
        window.scrollY +
        MOTION.navbarOffset;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'auto',
      });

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
      className="relative flex min-h-[100svh] items-center overflow-x-clip bg-bg pt-24 pb-10 md:pt-28"
    >
      {/* Background */}
      <HeroBackground />

      {/* Centered content block */}
      <div ref={parallaxRef} className="relative z-10 w-full">
        <div ref={scanStageRef} className="relative">
          {/* Thin cyan horizontal security scan line */}
          <div
            ref={scanBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 opacity-0 will-change-transform"
          >
            <div className="hero-scan-trail absolute inset-x-0 bottom-0 h-14" />
            <div className="hero-scan-beam h-px w-full" />
          </div>

          {/* Wide container (same width as the Navbar) */}
          <div className="mx-auto w-full max-w-[1350px] px-6 md:px-8">
            {/* ROW 1: eyebrow + headline get the FULL width */}
            <div className="flex flex-col">
              {/* Eyebrow */}
              <div
                data-hero-eyebrow
                className="mb-5 flex items-center gap-2"
              >
                <span
                  className="font-mono text-xs font-medium text-security"
                  aria-hidden="true"
                >
                  &gt;_
                </span>
                <p className="font-mono text-xs font-medium tracking-[0.12em] text-security uppercase">
                  {heroContent.eyebrow}
                </p>
              </div>

              {/* Single H1: big, wraps in 3 lines on desktop */}
              <h1
                id="hero-heading"
                ref={headlineRef}
                className="relative font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[1.05] font-semibold tracking-tight text-text"
              >
                {/* Pre-scan wireframe outline layer */}
                <span
                  ref={headlineOutlineRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 block select-none opacity-0"
                >
                  {heroContent.headlineLines.map((line, lineIndex) => (
                    <Fragment key={lineIndex}>
                      {lineIndex > 0 ? ' ' : null}
                      {line.map((segment, segIndex) => (
                        <span
                          key={segIndex}
                          className={
                            segment.highlight
                              ? 'hero-outline-keyword'
                              : 'hero-outline-text'
                          }
                        >
                          {segment.text}
                        </span>
                      ))}
                    </Fragment>
                  ))}
                </span>

                {/* Primary accessible solid layer */}
                <span
                  ref={headlineSolidRef}
                  className="relative block will-change-[clip-path]"
                >
                  {heroContent.headlineLines.map((line, lineIndex) => (
                    <Fragment key={lineIndex}>
                      {lineIndex > 0 ? ' ' : null}
                      {line.map((segment, segIndex) =>
                        segment.highlight ? (
                          <span
                            key={segIndex}
                            className="hero-keyword-glow"
                          >
                            {segment.text}
                          </span>
                        ) : (
                          <span key={segIndex}>{segment.text}</span>
                        )
                      )}
                    </Fragment>
                  ))}
                </span>
              </h1>
            </div>

            {/* ROW 2: paragraph, CTAs, stats, chips, terminal (left) + portrait (right) */}
            <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,680px)] lg:gap-10">
              {/* Left column */}
              <div className="flex flex-col">
                <p
                  ref={copyRef}
                  className="max-w-xl text-base leading-relaxed text-muted md:text-lg"
                >
                  {heroContent.positioning}
                </p>

                {/* CTA row */}
                <div
                  ref={actionsRef}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <div data-hero-action>
                    <Button
                      variant="primary"
                      href={heroContent.primaryCta.href}
                      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                        event.preventDefault();
                        handleAnchorScroll(heroContent.primaryCta.href);
                      }}
                      className="h-12 rounded-md"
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
                      rel={
                        resumeLink.external ? 'noopener noreferrer' : undefined
                      }
                      title={
                        resumeLink.isPlaceholder
                          ? heroContent.secondaryCta.href
                          : 'Open resume PDF'
                      }
                      onClick={
                        resumeLink.isPlaceholder
                          ? (event: MouseEvent<HTMLAnchorElement>) => {
                              event.preventDefault();
                              handleAnchorScroll('#contact');
                            }
                          : undefined
                      }
                      className="h-12 rounded-md"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>{heroContent.secondaryCta.label}</span>
                    </Button>
                  </div>

                  {/* Thin vertical divider */}
                  <span
                    aria-hidden="true"
                    className="hidden h-6 w-px bg-[rgba(250,250,250,0.12)] sm:inline-block"
                  />

                  {/* Social icon buttons: same h-12 & rounded-md */}
                  {siteConfig.socials.map((social) => {
                    const Icon = SOCIAL_ICONS[social.id];
                    const resolved = resolveSafeLink(
                      social.value,
                      social.isEmail
                    );

                    return (
                      <div key={social.id} data-hero-action>
                        <IconButton
                          href={resolved.href}
                          label={social.label}
                          title={
                            resolved.isPlaceholder ? social.value : social.label
                          }
                          target={resolved.external ? '_blank' : undefined}
                          rel={
                            resolved.external ? 'noopener noreferrer' : undefined
                          }
                          onClick={
                            resolved.isPlaceholder
                              ? (event: MouseEvent<HTMLAnchorElement>) => {
                                  event.preventDefault();
                                  handleAnchorScroll('#contact');
                                }
                              : undefined
                          }
                          className="h-12 w-12 rounded-md"
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </IconButton>
                      </div>
                    );
                  })}
                </div>

                {/* Stats row */}
                <div
                  data-hero-action
                  className="mt-10 flex max-w-xl items-center gap-6 border-t border-[rgba(250,250,250,0.08)] pt-6"
                >
                  {HERO_STATS.map((stat, i) => (
                    <Fragment key={stat.label}>
                      {i > 0 ? (
                        <span
                          aria-hidden="true"
                          className="h-8 w-px bg-[rgba(250,250,250,0.12)]"
                        />
                      ) : null}
                      <div>
                        <p className="font-display text-2xl font-semibold text-[#c6f432]">
                          {stat.value}
                        </p>
                        <p className="font-mono text-[11px] tracking-[0.1em] text-muted uppercase">
                          {stat.label}
                        </p>
                      </div>
                    </Fragment>
                  ))}
                </div>

                {/* Status chips */}
                <div data-hero-action className="mt-6 flex flex-wrap gap-2">
                  {HERO_CHIPS.map((chip) => (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-2 rounded-full border border-[rgba(250,250,250,0.1)] bg-[rgba(250,250,250,0.03)] px-3 py-1.5 font-mono text-xs text-muted"
                    >
                      <span aria-hidden="true">{chip.icon}</span>
                      {chip.label}
                    </span>
                  ))}
                </div>

                {/* Terminal card */}
                <div
                  data-hero-action
                  className="mt-6 max-w-xl overflow-hidden rounded-lg border border-[rgba(250,250,250,0.1)] bg-[rgba(250,250,250,0.03)] backdrop-blur-sm"
                >
                  <div className="flex items-center gap-2 border-b border-[rgba(250,250,250,0.08)] px-4 py-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    <span className="ml-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
                      priyadharshan@portfolio ~
                    </span>
                  </div>

                  <div className="space-y-1.5 px-4 py-4 font-mono text-sm">
                    {HERO_TERMINAL.map((line) => (
                      <p key={line.cmd} className="flex flex-wrap gap-x-2">
                        <span className="text-security">$</span>
                        <span className="text-muted">{line.cmd}</span>
                        <span className="text-[#c6f432]">→</span>
                        <span className="text-text">{line.out}</span>
                      </p>
                    ))}

                    <p className="flex flex-wrap items-baseline gap-x-2 pt-1">
                      <span className="text-security">$</span>
                      <span className="text-muted">quote</span>
                      <span className="text-[#c6f432]">→</span>
                      <span
                        lang="ta"
                        className="font-sans text-base leading-relaxed font-medium text-text"
                      >
                        கற்றது கைமண்ணளவு கல்லாதது உலகளவு
                      </span>
                    </p>
                    <p className="font-mono text-[11px] tracking-[0.08em] text-muted">
                      What I&apos;ve learned is a handful of sand; what I
                      haven&apos;t is the size of the world.
                    </p>

                    <p className="flex items-center gap-2 pt-1">
                      <span className="text-security">$</span>
                      <span className="inline-block h-4 w-2 animate-pulse bg-security" />
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: bigger 3D portrait, pulled up beside "default." */}
              <div
                ref={visualRef}
                className="flex w-full max-w-sm flex-col items-center justify-self-center lg:-mt-32 lg:mr-4 lg:max-w-[680px] lg:justify-self-end xl:mr-6"
              >
                <Portrait3D
                  dataUrl="/portrait-data.json"
                  showHint={false}
                  className={PORTRAIT_SIZE}
                  options={{ pointScale: 1.0, maxDpr: 1.75 }}
                />
                <p className="mt-3 text-center font-mono text-[11px] tracking-[0.12em] text-muted uppercase select-none">
                  <span className="text-security" aria-hidden="true">
                    &gt;_
                  </span>{' '}
                  Move cursor · click to burst
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Out-of-flow bottom scroll cue on desktop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden md:block">
        <div className="mx-auto w-full max-w-[1350px] px-6 md:px-8">
          <a
            href="#about"
            onClick={(event: MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
              handleAnchorScroll('#about');
            }}
            className="pointer-events-auto inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-security"
          >
            <ArrowDown
              className="h-3.5 w-3.5 text-security"
              aria-hidden="true"
            />
            <span>{heroContent.scrollPrompt}</span>
          </a>
        </div>
      </div>
    </section>
  );
}