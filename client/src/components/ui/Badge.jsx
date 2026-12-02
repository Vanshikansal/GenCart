import React from 'react';
import { cn } from '../../lib/utils';

const variantStyles = {
  default: 'bg-surface-100 text-surface-800 dark:bg-surface-800 dark:text-surface-200 border-surface-200 dark:border-surface-700',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border-brand-200 dark:border-brand-800',
  accent: 'bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300 border-accent-200 dark:border-accent-800',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  outline: 'bg-transparent text-surface-700 dark:text-surface-300 border-surface-300 dark:border-surface-700',
};

const dotStyles = {
  default: 'bg-surface-400',
  brand: 'bg-brand-500',
  accent: 'bg-accent-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  outline: 'bg-surface-400',
};

export function Badge({
  children,
  variant = 'default',
  dot = false,
  className = '',
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors',
        variantStyles[variant] || variantStyles.default,
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotStyles[variant] || dotStyles.default)}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
