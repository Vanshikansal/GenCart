import React from 'react';
import { cn } from '../../lib/utils';

export function Skeleton({ className = '', rounded = 'rounded-xl', ...props }) {
  return (
    <div
      className={cn(
        'animate-pulse bg-surface-200 dark:bg-surface-800',
        rounded,
        className
      )}
      {...props}
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={cn('space-y-2.5', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn('h-3.5', i === lines - 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 'md', className = '' }) {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };
  return <Skeleton rounded="rounded-full" className={cn(sizeMap[size] || sizeMap.md, className)} />;
}

export function SkeletonCard({ className = '' }) {
  return (
    <div
      className={cn(
        'p-5 border border-surface-200 dark:border-surface-800 rounded-2xl bg-white dark:bg-surface-900 space-y-4 shadow-sm',
        className
      )}
    >
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="pt-2 flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export default Skeleton;
