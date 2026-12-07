'use client';

import { useMemo, type CSSProperties } from 'react';
import { motion, useReducedMotion, type Transition } from 'motion/react';
import { cn } from '@/lib/cn';

export type GlowEffectProps = {
  className?: string;
  style?: CSSProperties;
  colors?: string[];
  mode?:
    | 'rotate'
    | 'pulse'
    | 'breathe'
    | 'colorShift'
    | 'flowHorizontal'
    | 'static';
  blur?:
    | number
    | 'softest'
    | 'soft'
    | 'medium'
    | 'strong'
    | 'stronger'
    | 'strongest'
    | 'none';
  transition?: Transition;
  scale?: number;
  duration?: number;
};

const BLUR_PRESETS = {
  softest: 'blur-xs',
  soft: 'blur-sm',
  medium: 'blur-md',
  strong: 'blur-lg',
  stronger: 'blur-xl',
  strongest: 'blur-2xl',
  none: 'blur-none',
} as const;

const DEFAULT_COLORS = ['#22D3EE', '#C6F432', '#22D3EE', '#C6F432'];

export function GlowEffect({
  className,
  style,
  colors = DEFAULT_COLORS,
  mode = 'rotate',
  blur = 'soft',
  transition,
  scale = 1,
  duration = 8,
}: GlowEffectProps) {
  const prefersReduced = useReducedMotion();
  const activeMode = prefersReduced ? 'static' : mode;

  // Memoised so parent re-renders never hand motion a fresh keyframe object
  // (which can restart a running animation).
  const animation = useMemo(() => {
    const base: Transition = { repeat: Infinity, duration, ease: 'linear' };
    const mirror: Transition = { ...base, repeatType: 'mirror' };

    const radial = colors.map(
      (color) =>
        `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 100%)`
    );

    switch (activeMode) {
      case 'rotate':
        return {
          background: [
            `conic-gradient(from 0deg at 50% 50%, ${colors.join(', ')})`,
            `conic-gradient(from 360deg at 50% 50%, ${colors.join(', ')})`,
          ],
          transition: transition ?? base,
        };
      case 'pulse':
        return {
          background: radial,
          scale: [1 * scale, 1.06 * scale, 1 * scale],
          opacity: [0.5, 0.9, 0.5],
          transition: transition ?? mirror,
        };
      case 'breathe':
        return {
          background: radial,
          scale: [1 * scale, 1.03 * scale, 1 * scale],
          transition: transition ?? mirror,
        };
      case 'colorShift':
        return {
          background: colors.map((color, index) => {
            const next = colors[(index + 1) % colors.length];
            return `conic-gradient(from 0deg at 50% 50%, ${color} 0%, ${next} 50%, ${color} 100%)`;
          }),
          transition: transition ?? mirror,
        };
      case 'flowHorizontal':
        return {
          // index-based (the old indexOf lookup broke with repeated colors)
          background: colors.map((color, index) => {
            const next = colors[(index + 1) % colors.length];
            return `linear-gradient(to right, ${color}, ${next})`;
          }),
          transition: transition ?? mirror,
        };
      default:
        return {
          background: `conic-gradient(from 45deg at 50% 50%, ${colors.join(', ')})`,
        };
    }
  }, [activeMode, colors, duration, scale, transition]);

  // Numeric blur used to build `blur-[Npx]` at runtime, which Tailwind
  // can't see at build time. Use an inline filter instead.
  const blurClass = typeof blur === 'number' ? undefined : BLUR_PRESETS[blur];
  const blurStyle: CSSProperties | undefined =
    typeof blur === 'number' ? { filter: `blur(${blur}px)` } : undefined;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        scale,
        ...blurStyle,
        ...style,
      }}
      animate={animation}
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full transform-gpu',
        blurClass,
        className
      )}
    />
  );
}