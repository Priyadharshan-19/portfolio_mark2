'use client';

import { useEffect, useRef } from 'react';
import {
  mountParticlePortrait,
  type PortraitData,
  type PortraitOptions,
} from '@/components/hero/particlePortrait';
import { cn } from '@/lib/cn';

export interface Portrait3DProps {
  className?: string;
  /** Path to the portrait data file inside /public. */
  dataUrl?: string;
  options?: PortraitOptions;
  label?: string;
  showHint?: boolean;
}

export default function Portrait3D({
  className = 'h-[380px] xl:h-[430px] w-full',
  dataUrl = '/portrait-data.json',
  options,
  label = 'Interactive 3D particle portrait of Dharshan',
  showHint = true,
}: Portrait3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const controller = new AbortController();
    let cancelled = false;
    let dispose: (() => void) | undefined;

    fetch(dataUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load portrait data (${res.status})`);
        }
        return res.json() as Promise<PortraitData>;
      })
      .then((data) => {
        if (!cancelled) {
          dispose = mountParticlePortrait(el, data, optionsRef.current);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        console.error(err);
      });

    return () => {
      cancelled = true;
      controller.abort();
      dispose?.();
    };
  }, [dataUrl]);

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Soft #0A0A0A radial cushion so particles read sharply over monochrome GradientASCII */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 50%, rgba(10, 10, 10, 0.85) 0%, rgba(10, 10, 10, 0.35) 55%, rgba(10, 10, 10, 0) 100%)',
        }}
      />

      <div
        ref={hostRef}
        role="img"
        aria-label={label}
        className={cn('relative cursor-crosshair select-none', className)}
      />

      {showHint ? (
        <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-muted/80 uppercase select-none">
          <span className="text-security" aria-hidden="true">
            &gt;_
          </span>{' '}
          Move cursor · click to burst
        </p>
      ) : null}
    </div>
  );
}