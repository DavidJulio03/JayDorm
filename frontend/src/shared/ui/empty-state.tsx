import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { Button } from './button';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'border-etown-gray/60 bg-surface flex flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center shadow-xs',
        className,
      )}
    >
      {icon ? <div className="text-etown-blue mb-3">{icon}</div> : null}
      <h2 className="font-display text-etown-navy text-lg font-bold">{title}</h2>
      <p className="text-ink-muted mt-1.5 max-w-sm text-sm">{description}</p>
      {actionLabel && onAction ? (
        <div className="mt-5">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
