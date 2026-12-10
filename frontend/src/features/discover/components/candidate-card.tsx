import { CheckCircle2, Eye, Sparkles } from 'lucide-react';
import type { DimensionStatus, DiscoverCandidate } from '@/domain/compatibility';
import { Avatar, Badge, Button, Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import {
  ACADEMIC_YEAR_LABELS,
  buildHabitChips,
  formatPrimaryResidence,
} from '../utils/habit-labels';

export interface CandidateCardProps {
  candidate: DiscoverCandidate;
  onOpenDetails?: () => void;
}

const CHIP_STATUS_CLASSES: Record<DimensionStatus, string> = {
  aligned: 'border-match-high/35 bg-match-high/15 text-etown-navy',
  neutral: 'border-match-mid/35 bg-match-mid/15 text-etown-navy',
  friction: 'border-etown-red/30 bg-etown-red/10 text-etown-navy',
};

export function CandidateCard({ candidate, onOpenDetails }: CandidateCardProps) {
  const { profile, compatibility } = candidate;
  const chips = buildHabitChips(candidate);
  const topHighlight = compatibility.highlights[0];
  const secondaryDorms = profile.habits.preferredResidences
    .slice(1)
    .map((id) => formatPrimaryResidence([id]));

  return (
    <Card
      as="article"
      aria-label={`${profile.fullName} roommate profile`}
      className="border-etown-gray/80 bg-surface flex flex-col gap-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar name={profile.fullName} src={profile.avatarUrl} size="lg" />
          <div className="min-w-0">
            <h2 className="font-display text-etown-navy truncate text-xl font-bold">
              {profile.fullName}
            </h2>
            <p className="text-ink-muted text-sm font-medium">
              {ACADEMIC_YEAR_LABELS[profile.academicYear]} · {profile.major}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {profile.emailVerified ? <Badge variant="verified" /> : null}
              <Badge variant="residence">
                {formatPrimaryResidence(profile.habits.preferredResidences)}
              </Badge>
            </div>
          </div>
        </div>

        <Badge variant="compatibility" score={compatibility.totalScore} className="shrink-0" />
      </div>

      {secondaryDorms.length > 0 ? (
        <p className="text-ink-muted text-xs font-medium">
          Also open to: <span className="text-etown-navy">{secondaryDorms.join(', ')}</span>
        </p>
      ) : null}

      <p className="text-ink line-clamp-3 text-sm leading-relaxed">{profile.bio}</p>

      <div className="grid grid-cols-2 gap-2.5" aria-label="Compatibility dimensions">
        {chips.map((chip) => (
          <div
            key={chip.key}
            className={cn(
              'rounded-xl border px-3 py-2 text-left transition-colors',
              CHIP_STATUS_CLASSES[chip.status],
            )}
          >
            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold tracking-wide uppercase">
              <span>{chip.label}</span>
              {chip.status === 'aligned' ? (
                <CheckCircle2 className="text-match-high h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
            </div>
            <p className="text-etown-navy mt-0.5 truncate text-xs font-semibold">{chip.value}</p>
          </div>
        ))}
      </div>

      {topHighlight ? (
        <div className="border-etown-blue/20 bg-etown-blue/5 flex items-center gap-2 rounded-xl border px-3 py-2">
          <Sparkles className="text-etown-blue h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="text-etown-navy text-xs font-medium">{topHighlight}</p>
        </div>
      ) : null}

      {onOpenDetails ? (
        <div className="flex justify-end border-t border-slate-100 pt-2">
          <Button variant="ghost" size="sm" onClick={onOpenDetails}>
            <Eye className="h-4 w-4" aria-hidden="true" />
            View full profile
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
