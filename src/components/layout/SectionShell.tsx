import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SectionShellProps {
  children: ReactNode;
  className?: string;
}

export function SectionShell({ children, className }: SectionShellProps) {
  return (
    <div className={cn('mx-auto w-full max-w-6xl px-6 md:px-8', className)}>
      {children}
    </div>
  );
}