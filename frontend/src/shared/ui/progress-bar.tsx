import { cn } from '@/shared/utils/cn';

export interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, max, label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clampedValue = Math.min(safeMax, Math.max(0, value));
  const percent = Math.round((clampedValue / safeMax) * 100);

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="text-etown-navy flex items-center justify-between text-xs font-semibold">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className="bg-etown-gray/40 h-2.5 w-full overflow-hidden rounded-full"
      >
        <div
          className="bg-etown-blue h-full rounded-full transition-[width] duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
