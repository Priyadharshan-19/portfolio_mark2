
'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

interface Token {
  text: string;
  tail: string;
  hl: boolean;
  space: boolean;
}

function parse(source: string): Token[] {
  const tokens: Token[] = [];

  source.split(/(\*\*[^*]+\*\*)/).forEach((segment) => {
    if (!segment) return;

    const hl =
      segment.length > 4 &&
      segment.startsWith('**') &&
      segment.endsWith('**');

    const raw = hl ? segment.slice(2, -2) : segment;

    raw.split(/(\s+)/).forEach((part) => {
      if (!part) return;

      const prev = tokens[tokens.length - 1];

      if (/^\s+$/.test(part)) {
        if (prev) prev.space = true;
        return;
      }

      // Keep trailing punctuation outside highlighted phrases.
      if (prev && !prev.space && prev.hl && !hl) {
        prev.tail += part;
        return;
      }

      tokens.push({
        text: part,
        tail: '',
        hl,
        space: false,
      });
    });
  });

  return tokens;
}

interface BlurHighlightProps {
  text: string;
  as?: 'p' | 'span' | 'div';
  className?: string;
  stagger?: number;
  duration?: number;
  blur?: number;
  delay?: number;
  highlightDuration?: number;
  threshold?: number;
}

const NEON_GLOW_ACTIVE =
  '0 0 6px rgba(198, 244, 50, 0.55), 0 0 16px rgba(198, 244, 50, 0.28), 0 0 28px rgba(198, 244, 50, 0.12)';

const NEON_GLOW_REST = '0 0 0 rgba(198, 244, 50, 0)';

export function BlurHighlight({
  text,
  as = 'p',
  className,
  stagger = 26,
  duration = 650,
  blur = 10,
  delay = 0,
  highlightDuration = 550,
  threshold = 0.35,
}: BlurHighlightProps) {
  const Tag = as;
  const ref = useRef<HTMLElement>(null);

  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  const tokens = useMemo(() => parse(text), [text]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    setReduced(reduceMotion);

    if (reduceMotion) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold }
    );

    io.observe(el);

    return () => io.disconnect();
  }, [threshold]);

  const revealEnd =
    delay + Math.max(tokens.length - 1, 0) * stagger + duration;

  const colorStart = revealEnd + 120;

  return (
    <Tag ref={ref} className={className}>
      {tokens.map((token, i) => {
        const wordStyle: CSSProperties = {
          display: 'inline-block',
          whiteSpace: 'pre',
          opacity: visible ? 1 : 0,
          filter: visible ? 'blur(0px)' : `blur(${blur}px)`,
          transform: visible ? 'translateY(0)' : 'translateY(0.2em)',
          transition: reduced
            ? 'none'
            : `opacity ${duration}ms ease ${delay + i * stagger}ms, filter ${duration}ms ease ${delay + i * stagger}ms, transform ${duration}ms cubic-bezier(.2,.7,.2,1) ${delay + i * stagger}ms`,
        };

        const accentStyle: CSSProperties | undefined = token.hl
          ? {
              textShadow: visible
                ? NEON_GLOW_ACTIVE
                : NEON_GLOW_REST,
              transition: reduced
                ? 'none'
                : `color ${highlightDuration}ms ease ${colorStart + i * 16}ms, text-shadow ${highlightDuration}ms ease ${colorStart + i * 16}ms`,
            }
          : undefined;

        return (
          <span key={i} style={wordStyle}>
            <span
              style={accentStyle}
              className={cn(token.hl && visible && 'text-primary')}
            >
              {token.text}
            </span>

            {token.tail}
            {token.space ? ' ' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
