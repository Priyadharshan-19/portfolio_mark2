'use client';

import { useState } from 'react';
import type { AboutPhotoItem } from '@/data/types';
import { FieldDeck } from '@/components/about/FieldDeck';
import { FieldLamp } from '@/components/about/FieldLamp';

interface FieldShowcaseProps {
  galleryLabel: string;
  photos: readonly AboutPhotoItem[];
}

const CHIP =
  'rounded-md border border-[rgba(34,211,238,0.30)] bg-[rgba(34,211,238,0.10)] px-2.5 py-1 font-mono text-[11px] font-medium leading-none tracking-[0.08em] text-security';

const pad = (n: number) => String(n).padStart(2, '0');

export function FieldShowcase({ galleryLabel, photos }: FieldShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lit, setLit] = useState(true);

  const total = photos.length;
  if (total === 0) return null;

  const activePhoto = photos[activeIndex] ?? photos[0];

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[rgba(250,250,250,0.08)]">
      {/* Header strip: joined to the stage so both share one edge */}
      <div className="flex h-14 items-center justify-between gap-3 border-b border-[rgba(250,250,250,0.08)] bg-surface px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs leading-none tracking-[0.12em] uppercase">
          <span className="text-security" aria-hidden="true">
            &gt;_
          </span>
          <span className="truncate font-medium text-text">{galleryLabel}</span>
          <span className="shrink-0 text-muted tabular-nums">
            {pad(activeIndex + 1)} / {pad(total)}
          </span>
        </div>

        <span className="flex max-w-[48%] shrink-0">
          <span className={`truncate uppercase ${CHIP}`}>{activePhoto.tag}</span>
        </span>
      </div>

      {/* Interactive stage: pull-cord lamp top-right + throwable photo deck */}
      <div className="relative overflow-hidden bg-[rgba(23,23,23,0.45)] px-4 pt-20 pb-6 sm:px-6 sm:pt-14 sm:pb-8">
        {/* Subtle studio grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(rgba(250, 250, 250, 0.08) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Hanging pull-cord lamp, kept in the gutter beside the cards */}
        <FieldLamp
          checked={lit}
          onCheckedChange={setLit}
          label="Toggle photo lighting"
          className="!absolute top-0 right-1 z-20 w-14 sm:right-2 sm:w-16"
        />

        {/* Throwable card pile */}
        <div className="relative z-10">
          <FieldDeck photos={photos} lit={lit} onTopChange={setActiveIndex} />
        </div>
      </div>
    </div>
  );
}