import type { HeadlineSegment } from '@/data/types';
import { cn } from '@/lib/cn';

interface SectionHeaderProps {
  id: string;
  eyebrow: string;
  title: string | readonly HeadlineSegment[];
  description?: string;
  className?: string;
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <div className="mb-4 flex items-center gap-2">
        <span
          className="font-mono text-xs font-medium text-security"
          aria-hidden="true"
        >
          &gt;_
        </span>
        <p className="font-mono text-xs font-medium tracking-[0.12em] text-security uppercase">
          {eyebrow}
        </p>
      </div>

      <h2
        id={id}
        className="font-display font-semibold tracking-[-0.03em] text-text"
        style={{
          fontSize: 'var(--text-section)',
          lineHeight: 1.08,
        }}
      >
        {typeof title === 'string'
          ? title
          : title.map((segment, index) =>
              segment.highlight ? (
                <span key={index} className="text-primary">
                  {segment.text}
                </span>
              ) : (
                <span key={index}>{segment.text}</span>
              )
            )}
      </h2>

      {description ? (
        <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-muted md:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}