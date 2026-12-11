import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'onChange'
> {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  valueDisplay?: string;
  hint?: string;
  onValueChange: (nextValue: number) => void;
}

export function Slider({
  id,
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  valueDisplay,
  hint,
  className,
  'aria-describedby': externalDescribedBy,
  onValueChange,
  ...props
}: SliderProps) {
  const generatedId = useId();
  const sliderId = id ?? generatedId;
  const hintId = `${sliderId}-hint`;
  const span = max - min > 0 ? max - min : 1;
  const clampedPercent = Math.min(100, Math.max(0, ((value - min) / span) * 100));

  const describedBy =
    [externalDescribedBy, hint ? hintId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('glass-surface space-y-3 rounded-2xl p-4', className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={sliderId} className="text-etown-navy text-sm font-semibold">
          {label}
        </label>
        {valueDisplay !== undefined ? (
          <span className="border-jay-sky/30 bg-etown-blue/25 font-display text-jay-sky inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold">
            {valueDisplay}
          </span>
        ) : null}
      </div>

      <div className="relative flex h-6 items-center">
        <div
          aria-hidden="true"
          className="h-2 w-full overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10"
        >
          <div
            className="from-etown-blue to-jay-sky h-full rounded-full bg-gradient-to-r transition-[width] duration-150"
            style={{ width: `${clampedPercent}%` }}
          />
        </div>

        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-describedby={describedBy}
          onChange={(event) => onValueChange(Number(event.target.value))}
          className="jay-slider focus-visible:outline-jay-sky absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
          {...props}
        />
      </div>

      {hint ? (
        <p id={hintId} className="text-ink-muted text-xs leading-relaxed">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
