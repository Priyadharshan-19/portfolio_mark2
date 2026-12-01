'use client';

import type { CSSProperties } from 'react';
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

export function GlowEffect({
  className,
  style,
  colors = ['#22D3EE', '#C6F432', '#22D3EE', '#C6F432'],
  mode = 'rotate',
  blur = 'soft',
  transition,
  scale = 1,
  duration = 8,
}: GlowEffectProps) {
  const prefersReduced = useReducedMotion();
  const activeMode = prefersReduced ? 'static' : mode;

  const BASE_TRANSITION: Transition = {
    repeat: Infinity,
    duration,
    ease: 'linear',
  };

  const animations = {
    rotate: {
      background: [
        `conic-gradient(from 0deg at 50% 50%, ${colors.join(', ')})`,
        `conic-gradient(from 360deg at 50% 50%, ${colors.join(', ')})`,
      ],
      transition: transition ?? BASE_TRANSITION,
    },
    pulse: {
      background: colors.map(
        (color) =>
          `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 100%)`
      ),
      scale: [1 * scale, 1.06 * scale, 1 * scale],
      opacity: [0.5, 0.9, 0.5],
      transition: transition ?? {
        ...BASE_TRANSITION,
        repeatType: 'mirror' as const,
      },
    },
    breathe: {
      background: colors.map(
        (color) =>
          `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 100%)`
      ),
      scale: [1 * scale, 1.03 * scale, 1 * scale],
      transition: transition ?? {
        ...BASE_TRANSITION,
        repeatType: 'mirror' as const,
      },
    },
    colorShift: {
      background: colors.map((color, index) => {
        const nextColor = colors[(index + 1) % colors.length];
        return `conic-gradient(from 0deg at 50% 50%, ${color} 0%, ${nextColor} 50%, ${color} 100%)`;
      }),
      transition: transition ?? {
        ...BASE_TRANSITION,
        repeatType: 'mirror' as const,
      },
    },
    flowHorizontal: {
      background: colors.map((color) => {
        const nextColor = colors[(colors.indexOf(color) + 1) % colors.length];
        return `linear-gradient(to right, ${color}, ${nextColor})`;
      }),
      transition: transition ?? {
        ...BASE_TRANSITION,
        repeatType: 'mirror' as const,
      },
    },
    static: {
      background: `conic-gradient(from 45deg at 50% 50%, ${colors.join(', ')})`,
    },
  };

  const getBlurClass = (blurValue: GlowEffectProps['blur']) => {
    if (typeof blurValue === 'number') {
      return `blur-[${blurValue}px]`;
    }

    const presets = {
      softest: 'blur-xs',
      soft: 'blur-sm',
      medium: 'blur-md',
      strong: 'blur-lg',
      stronger: 'blur-xl',
      strongest: 'blur-2xl',
      none: 'blur-none',
    };

    return presets[blurValue as keyof typeof presets];
  };

  return (
    <motion.div
      aria-hidden="true"
      style={
        {
          ...style,
          '--scale': scale,
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        } as CSSProperties
      }
      animate={animations[activeMode]}
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full',
        'scale-[var(--scale)] transform-gpu',
        getBlurClass(blur),
        className
      )}
    />
  );
}