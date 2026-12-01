'use client';

/**
 * Site-wide scroll effects, switched on with data attributes:
 *   data-reveal            fade and rise as it enters (staggered in groups)
 *   data-clip              wipe-up reveal, for headings
 *   data-parallax="40"     drifts up to 40px against the scroll
 *   data-zoom              settles from 1.15x scale (parent needs overflow-hidden)
 *   data-line              draws left to right with the scroll
 * Give each element only one of these, and none that GSAP already animates.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap';

export function ScrollEffects() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    registerGsapPlugins();
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const all = (selector: string) =>
        gsap.utils.toArray<HTMLElement>(selector);
      // Only hide what is still below the fold, so nothing visible flashes.
      const belowFold = (el: HTMLElement) =>
        el.getBoundingClientRect().top > window.innerHeight * 0.9;

      // Reading progress bar
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
        }
      );

      // Staggered rise
      const reveals = all('[data-reveal]').filter(belowFold);
      if (reveals.length > 0) {
        gsap.set(reveals, { opacity: 0, y: 48 });
        ScrollTrigger.batch(reveals, {
          // clamp() lets items at the very bottom of the page still fire
          start: 'clamp(top 88%)',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: 'expo.out',
              stagger: 0.09,
              overwrite: true,
              clearProps: 'transform,opacity',
            }),
        });
      }

      // Heading wipe
      all('[data-clip]')
        .filter(belowFold)
        .forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0% 0% 100% 0%)', y: 36 },
            {
              clipPath: 'inset(0% 0% -20% 0%)',
              y: 0,
              duration: 1.1,
              ease: 'expo.out',
              clearProps: 'clipPath,transform',
              scrollTrigger: {
                trigger: el,
                start: 'clamp(top 88%)',
                once: true,
              },
            }
          );
        });

      // Parallax drift
      all('[data-parallax]').forEach((el) => {
        const distance = Number(el.dataset.parallax) || 40;
        gsap.fromTo(
          el,
          { y: distance },
          {
            y: -distance,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // Image settle
      all('[data-zoom]').forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.15 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top bottom',
              end: 'center center',
              scrub: true,
            },
          }
        );
      });

      // Divider draw
      all('[data-line]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'clamp(top 95%)',
              end: 'clamp(top 60%)',
              scrub: 0.5,
            },
          }
        );
      });
    });

    return () => mm.revert();
  }, [pathname]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-0.5 origin-left scale-x-0 bg-[#22D3EE] motion-reduce:hidden"
    />
  );
}