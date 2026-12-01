'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { ScrollEffects } from '@/components/providers/ScrollEffects';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap';

interface SmoothScrollProviderProps {
  children: ReactNode;
}

function LenisScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update());

  useEffect(() => {
    registerGsapPlugins();
    let active = true;

    // Trigger positions shift once web fonts swap in.
    document.fonts?.ready.then(
      () => {
        if (active) ScrollTrigger.refresh();
      },
      () => {}
    );

    return () => {
      active = false;
    };
  }, []);

  return null;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();

    mediaQuery.addEventListener('change', syncPreference);
    return () => {
      mediaQuery.removeEventListener('change', syncPreference);
    };
  }, []);

  // Drive Lenis from GSAP's ticker so scroll and animation share one frame.
  useEffect(() => {
    registerGsapPlugins();

    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // GSAP defaults
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        // Reduced motion falls back to native scrolling. Never call stop():
        // a stopped Lenis blocks the mouse wheel.
        smoothWheel: !reducedMotion,
        syncTouch: false,
        lerp: 0.085, // lower = longer, silkier glide
        wheelMultiplier: 1,
        anchors: true, // smooth in-page links
        stopInertiaOnNavigate: true,
      }}
    >
      <LenisScrollTriggerSync />
      <ScrollEffects />
      {children}
    </ReactLenis>
  );
}