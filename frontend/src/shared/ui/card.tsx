import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section';
  children: ReactNode;
}

export function Card({ as = 'div', className, children, ...props }: CardProps) {
  const Component = as;

  return (
    <Component className={cn('glass-panel rounded-3xl p-5 sm:p-6', className)} {...props}>
      {children}
    </Component>
  );
}
