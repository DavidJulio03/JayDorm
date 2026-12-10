import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section';
  children: ReactNode;
}

export function Card({ as = 'div', className, children, ...props }: CardProps) {
  const Component = as;

  return (
    <Component
      className={cn('border-etown-gray/60 bg-surface rounded-2xl border p-5 shadow-xs', className)}
      {...props}
    >
      {children}
    </Component>
  );
}
