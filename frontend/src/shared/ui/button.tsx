import type { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'match';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-etown-blue text-white border border-white/15 hover:bg-etown-blue-hover shadow-[0_8px_24px_rgba(29,94,214,0.34)]',
  secondary:
    'border border-white/15 bg-white/[0.06] text-etown-navy backdrop-blur-md hover:border-white/25 hover:bg-white/[0.11]',
  ghost: 'bg-transparent text-ink hover:bg-white/[0.08] hover:text-etown-navy',
  danger:
    'bg-danger-solid text-white border border-white/15 hover:bg-red-700 shadow-[0_8px_24px_rgba(220,38,38,0.28)]',
  match:
    'bg-match-solid text-white border border-emerald-300/20 hover:bg-emerald-800 shadow-[0_8px_24px_rgba(4,120,87,0.34)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-xl',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-12 px-6 text-base rounded-2xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading ? true : undefined}
      className={cn(
        'focus-visible:outline-jay-sky inline-flex cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55 [&>svg]:shrink-0',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
