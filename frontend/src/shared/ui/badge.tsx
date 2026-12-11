import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

type CompatibilityTier = 'high' | 'mid' | 'low';

export type BadgeProps =
  | { variant: 'verified'; className?: string }
  | { variant: 'compatibility'; score: number; className?: string }
  | { variant: 'residence' | 'neutral'; children: ReactNode; className?: string };

const TIER_CLASSES: Record<CompatibilityTier, string> = {
  high: 'border-match-high/35 bg-match-high/15 text-etown-navy',
  mid: 'border-match-mid/35 bg-match-mid/15 text-etown-navy',
  low: 'border-white/15 bg-white/[0.08] text-ink',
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
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md';

  if (props.variant === 'verified') {
    return (
      <span
        className={cn(
          baseClasses,
          'border-jay-sky/35 bg-jay-sky/15 text-etown-navy',
          props.className,
        )}
      >
        <ShieldCheck className="text-jay-sky h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
      ? 'border-jay-sky/30 bg-etown-blue/25 text-etown-navy'
      : 'border-white/14 bg-white/[0.06] text-ink';

  return (
    <span className={cn(baseClasses, staticVariantClass, props.className)}>{props.children}</span>
  );
}
