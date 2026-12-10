import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

type CompatibilityTier = 'high' | 'mid' | 'low';

export type BadgeProps =
  | { variant: 'verified'; className?: string }
  | { variant: 'compatibility'; score: number; className?: string }
  | { variant: 'residence' | 'neutral'; children: ReactNode; className?: string };

const TIER_CLASSES: Record<CompatibilityTier, string> = {
  high: 'border-match-high/40 bg-match-high/15 text-etown-navy',
  mid: 'border-match-mid/40 bg-match-mid/15 text-etown-navy',
  low: 'border-match-low/40 bg-match-low/15 text-etown-navy',
};

function getCompatibilityTier(score: number): CompatibilityTier {
  if (score >= 80) {
    return 'high';
  }
  if (score >= 55) {
    return 'mid';
  }
  return 'low';
}

export function Badge(props: BadgeProps) {
  const baseClasses =
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold';

  if (props.variant === 'verified') {
    return (
      <span
        className={cn(
          baseClasses,
          'border-jay-sky/40 bg-jay-sky/20 text-etown-navy',
          props.className,
        )}
      >
        <ShieldCheck className="text-etown-blue h-3.5 w-3.5" aria-hidden="true" />
        Verified @etown.edu
      </span>
    );
  }

  if (props.variant === 'compatibility') {
    const roundedScore = Math.round(props.score);
    const tier = getCompatibilityTier(roundedScore);
    return (
      <span
        data-tier={tier}
        className={cn(baseClasses, 'font-display', TIER_CLASSES[tier], props.className)}
      >
        {roundedScore}% Match
      </span>
    );
  }

  const staticVariantClass =
    props.variant === 'residence'
      ? 'border-etown-blue/25 bg-etown-blue/10 text-etown-blue'
      : 'border-etown-gray/80 bg-canvas text-ink-muted';

  return (
    <span className={cn(baseClasses, staticVariantClass, props.className)}>{props.children}</span>
  );
}
