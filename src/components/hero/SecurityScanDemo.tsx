import { Check, ShieldCheck, Terminal } from 'lucide-react';
import { heroContent } from '@/data/hero';
import { cn } from '@/lib/cn';

const TONE_CLASSES = {
  security: 'text-security',
  neutral: 'text-accent',
  muted: 'text-muted',
} as const;

export function SecurityScanDemo() {
  const { scanDemo } = heroContent;

  return (
    <aside
      aria-label="Illustrative security scan demo"
      className="w-full overflow-hidden rounded-xl border border-[rgba(250,250,250,0.08)] bg-surface/90 shadow-2xl backdrop-blur-md"
    >
      {/* Header bar — strictly neutral + cyan */}
      <div className="flex items-center justify-between border-b border-[rgba(250,250,250,0.08)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-security" aria-hidden="true" />
          <span className="font-mono text-xs tracking-[0.06em] text-text">
            {scanDemo.windowTitle}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded border border-[rgba(34,211,238,0.30)] bg-[rgba(34,211,238,0.12)] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-security uppercase">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          {scanDemo.badge}
        </span>
      </div>

      {/* Terminal body */}
      <div className="bg-bg/90 p-4 font-mono text-xs leading-relaxed">
        <div className="flex items-center gap-2 text-text">
          <span className="text-security select-none" aria-hidden="true">
            &gt;_
          </span>
          <code className="truncate">{scanDemo.command}</code>
        </div>

        <ul className="mt-4 space-y-1.5 border-t border-[rgba(250,250,250,0.08)] pt-3">
          {scanDemo.lines.map((line) => (
            <li
              key={line.id}
              data-scan-line
              className="relative -mx-2 flex items-center justify-between gap-3 overflow-hidden rounded-md px-2 py-1.5 text-[11px]"
            >
              {/* Brief cyan sweep highlight when the hero scan line crosses this row */}
              <span
                data-scan-flash
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-md border border-[rgba(34,211,238,0.35)] bg-[rgba(34,211,238,0.14)] opacity-0"
              />

              <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                <span className="inline-block w-16 shrink-0 rounded border border-[rgba(34,211,238,0.30)] bg-[rgba(34,211,238,0.12)] px-1.5 py-0.5 text-center text-[10px] tracking-[0.08em] text-security">
                  {line.tag}
                </span>
                <span className="truncate text-muted">{line.detail}</span>
              </div>

              {/* Status slot: defaults to verified on SSR / reduced-motion; swaps from SCAN as beam passes */}
              <div className="relative z-10 flex shrink-0 items-center justify-end">
                <span
                  data-scan-pending
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 text-[10px] tracking-[0.12em] text-muted uppercase opacity-0"
                >
                  SCAN...
                </span>
                <span
                  data-scan-verified
                  className={cn(
                    'inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase',
                    TONE_CLASSES[line.tone]
                  )}
                >
                  <Check className="h-3 w-3 text-security" aria-hidden="true" />
                  <span>{line.status}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-3.5 border-t border-[rgba(250,250,250,0.08)] pt-2.5 text-[10px] tracking-[0.06em] text-muted">
          {scanDemo.footnote}
        </p>
      </div>
    </aside>
  );
}