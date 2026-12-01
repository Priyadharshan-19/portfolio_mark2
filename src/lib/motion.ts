export const MOTION = {
  ease: {
    out: 'power3.out',
    expo: 'expo.out',
  },
  duration: {
    fast: 0.5,
    base: 0.65,
    headline: 0.85,
  },
  stagger: {
    tight: 0.06,
    lines: 0.09,
  },
  navbarOffset: -96,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}