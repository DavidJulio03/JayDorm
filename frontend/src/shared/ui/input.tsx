import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function Input({
  id,
  label,
  hint,
  error,
  className,
  'aria-describedby': externalDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const describedBy =
    [externalDescribedBy, hint ? hintId : undefined, error ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="text-etown-navy block text-sm font-semibold">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'text-etown-navy placeholder:text-ink-muted focus-visible:outline-jay-sky w-full rounded-xl border bg-white/[0.05] px-3.5 py-2.5 text-sm backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
          error ? 'border-etown-red' : 'border-white/14',
          className,
        )}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-ink-muted text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-etown-red text-xs font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}
