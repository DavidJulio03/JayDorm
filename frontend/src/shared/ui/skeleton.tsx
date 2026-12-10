import { cn } from '@/shared/utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('bg-etown-gray/40 animate-pulse rounded-xl', className)}
    />
  );
}
