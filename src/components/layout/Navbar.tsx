'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { siteConfig } from '@/data/site';
import { cn } from '@/lib/cn';
import { gsap, registerGsapPlugins, useGSAP } from '@/lib/gsap';
import { MOTION, prefersReducedMotion } from '@/lib/motion';

export function Navbar() {
  const navScopeRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const [activeId, setActiveId] = useState<string>('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Subtle top entrance matching the <2s hero choreography
  useGSAP(
    () => {
      registerGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from('[data-nav-shell]', {
        y: -16,
        opacity: 0,
        duration: MOTION.duration.fast,
        ease: MOTION.ease.out,
        clearProps: 'transform,opacity',
      });
    },
    { scope: navScopeRef }
  );

  // Track active section via IntersectionObserver
  useEffect(() => {
    const ids = siteConfig.navItems.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleTopReset = () => {
      if (window.scrollY < 160) setActiveId('');
    };

    window.addEventListener('scroll', handleTopReset, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleTopReset);
    };
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const scrollToTarget = (href: string) => {
    setMenuOpen(false);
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
      duration: 1.0,
    });
  };

  return (
    <header
      ref={navScopeRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 sm:pt-5"
    >
      <nav
        data-nav-shell
        aria-label="Primary navigation"
        className="pointer-events-auto mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between rounded-xl border border-[rgba(250,250,250,0.08)] bg-[rgba(23,23,23,0.80)] px-4 backdrop-blur-md sm:px-6"
      >
        {/* Brand mark with cyan >_ */}
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault();
            scrollToTarget('#hero');
          }}
          className="inline-flex items-center gap-2 rounded font-mono text-sm font-medium tracking-[0.08em] text-text transition-opacity hover:opacity-90"
        >
          <span className="text-security" aria-hidden="true">
            &gt;_
          </span>
          <span>{siteConfig.brandMark}</span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {siteConfig.navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToTarget(item.href);
                  }}
                  className={cn(
                    'relative inline-flex items-center rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'text-primary'
                      : 'text-muted hover:text-text'
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-primary"
                    />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[rgba(250,250,250,0.08)] bg-bg/60 text-accent transition-colors hover:border-[rgba(229,229,229,0.24)] hover:text-text md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      {menuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="pointer-events-auto mx-auto mt-2 w-full max-w-[1200px] rounded-xl border border-[rgba(250,250,250,0.08)] bg-surface/95 p-3 backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {siteConfig.navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToTarget(item.href);
                    }}
                    className={cn(
                      'flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-bg text-primary'
                        : 'text-muted hover:bg-bg/60 hover:text-text'
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </header>
  );
}