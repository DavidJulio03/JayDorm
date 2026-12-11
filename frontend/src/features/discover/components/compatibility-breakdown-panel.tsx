import { Sparkles } from 'lucide-react';
import type { CompatibilityResult, DimensionStatus } from '@/domain/compatibility';
import { cn } from '@/shared/utils/cn';
import { DIMENSION_LABELS, DIMENSION_STATUS_LABELS } from '../utils/habit-labels';

export interface CompatibilityBreakdownPanelProps {
  candidateName: string;
  compatibility: CompatibilityResult;
}

const STATUS_BADGE_CLASSES: Record<DimensionStatus, string> = {
  aligned: 'border-match-high/35 bg-match-high/15 text-etown-navy',
  neutral: 'border-match-mid/35 bg-match-mid/15 text-etown-navy',
  friction: 'border-etown-red/35 bg-etown-red/15 text-etown-navy',
};

const BAR_FILL_CLASSES: Record<DimensionStatus, string> = {
  aligned: 'bg-match-high',
  neutral: 'bg-match-mid',
  friction: 'bg-etown-red',
};

export function CompatibilityBreakdownPanel({
  candidateName,
  compatibility,
}: CompatibilityBreakdownPanelProps) {
  return (
    <section
      aria-labelledby="compatibility-breakdown-heading"
      className="glass-surface space-y-4 rounded-2xl p-4"
    >
      <div>
        <h3
          id="compatibility-breakdown-heading"
          className="font-display text-etown-navy text-sm font-bold"
        >
          Compatibility Breakdown
        </h3>
        <p className="text-ink-muted text-xs">
          How <span className="text-etown-navy font-semibold">{candidateName}</span> matches your
          priorities
        </p>
      </div>

      <ul className="space-y-3">
        {compatibility.dimensions.map((dimension) => (
          <li
            key={dimension.key}
            className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-etown-navy text-xs font-semibold">
                {DIMENSION_LABELS[dimension.key]}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                    STATUS_BADGE_CLASSES[dimension.status],
                  )}
                >
                  {DIMENSION_STATUS_LABELS[dimension.status]}
                </span>
                <span className="font-display text-etown-navy text-xs font-bold">
                  {dimension.score}%
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
            >
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  BAR_FILL_CLASSES[dimension.status],
                )}
                style={{ width: `${Math.max(4, Math.min(100, dimension.score))}%` }}
              />
            </div>

            <p className="text-ink-muted text-xs">{dimension.summary}</p>
          </li>
        ))}
      </ul>

      <div className="border-t border-white/10 pt-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="text-jay-sky h-4 w-4" aria-hidden="true" />
          <h4 className="text-etown-navy text-xs font-bold tracking-wide uppercase">
            Shared highlights
          </h4>
        </div>
        {compatibility.highlights.length > 0 ? (
          <ul className="text-ink-muted mt-2 list-disc space-y-1 pl-4 text-xs">
            {compatibility.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-muted mt-1.5 text-xs">
            Different daily routines — review individual habits carefully before matching.
          </p>
        )}
      </div>
    </section>
  );
}
