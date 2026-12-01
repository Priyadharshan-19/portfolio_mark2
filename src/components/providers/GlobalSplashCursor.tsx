'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const SplashCursor = dynamic(() => import('@/components/reactbits/SplashCursor'), {
  ssr: false,
  loading: () => null,
});

// Strict palette: security cyan (#22D3EE) with neutral accent (#E5E5E5) highlights
const SPLASH_SECURITY_COLORS = ['#22D3EE', '#22D3EE', '#E5E5E5'];

export function GlobalSplashCursor() {
  const [eligible, setEligible] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    const viewportMq = window.matchMedia('(min-width: 768px)');
    const pointerMq = window.matchMedia('(pointer: fine)');
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const ok = viewportMq.matches && pointerMq.matches && !reduceMq.matches;
      setEligible(ok);
      if (!ok) setActivated(false);
    };

    evaluate();

    viewportMq.addEventListener('change', evaluate);
    pointerMq.addEventListener('change', evaluate);
    reduceMq.addEventListener('change', evaluate);

    return () => {
      viewportMq.removeEventListener('change', evaluate);
      pointerMq.removeEventListener('change', evaluate);
      reduceMq.removeEventListener('change', evaluate);
    };
  }, []);

  // Defer WebGL fluid init until the first real desktop pointer move to keep initial LCP/TBT untouched
  useEffect(() => {
    if (!eligible || activated) return undefined;

    const onFirstPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      setActivated(true);
    };

    window.addEventListener('pointermove', onFirstPointerMove, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointermove', onFirstPointerMove);
    };
  }, [eligible, activated]);

  if (!eligible || !activated) return null;

  return (
    <SplashCursor
      colors={SPLASH_SECURITY_COLORS}
      rainbow={false}
      colorSpeed={0.35}
      intensity={1.1}
      size={0.8}
      force={1.0}
      swirl={2.8}
      trail={0.9}
      momentum={0.95}
      shading={0.7}
      glow={0.18}
      quality="medium"
      clickSplash={false}
      intro={false}
      theme="dark"
      zIndex={30}
      style={{ opacity: 0.78, mixBlendMode: 'screen' }}
    />
  );
}