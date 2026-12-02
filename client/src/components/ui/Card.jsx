import React from 'react';
import { cn } from '../../lib/utils';

export function Card({ children, className = '', hoverable = false, glass = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border transition-all duration-200',
        glass
          ? 'bg-white/80 dark:bg-surface-900/80 backdrop-blur-md border-surface-200/60 dark:border-surface-800/60'
          : 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-800 shadow-sm',
        hoverable && 'hover:shadow-md hover:border-surface-300 dark:hover:border-surface-700 hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={cn('p-6 pb-4 flex flex-col gap-1.5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3
      className={cn('text-lg font-bold tracking-tight text-surface-900 dark:text-surface-100', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p
      className={cn('text-sm text-surface-500 dark:text-surface-400', className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={cn('p-6 pt-0', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={cn(
        'p-6 pt-0 flex items-center justify-between border-t border-surface-100 dark:border-surface-800/80 mt-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
