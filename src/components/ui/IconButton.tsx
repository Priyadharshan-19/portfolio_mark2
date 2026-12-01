import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
  children: ReactNode;
}

export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <a
      aria-label={label}
      className={cn(
        'inline-flex h-12 w-12 items-center justify-center rounded-md border border-[rgba(250,250,250,0.08)] bg-surface/70 text-accent transition-colors duration-150 hover:border-[rgba(34,211,238,0.35)] hover:text-security focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className
      )}
      {...props}
    >
      {children}
    </a>
  );
}