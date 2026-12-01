import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary';

interface BaseProps {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

type AnchorButtonProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = AnchorButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-bg border border-primary hover:bg-primary/90 active:scale-[0.99]',
  secondary:
    'bg-surface/80 text-accent border border-accent/40 hover:border-accent hover:bg-surface active:scale-[0.99]',
};

const BASE_CLASSES =
  'inline-flex h-12 items-center justify-center gap-2 rounded-md px-6 font-sans text-sm font-medium tracking-[-0.01em] transition-colors transition-transform duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export function Button(props: ButtonProps) {
  const { variant = 'primary', className, children } = props;
  const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);

  if (typeof props.href === 'string') {
    const { variant: _v, className: _c, children: _ch, ...anchorProps } = props;
    return (
      <a className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const { variant: _v, className: _c, children: _ch, type = 'button', ...buttonProps } = props;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}