import { Sparkles } from 'lucide-react';
import { normalizeWeights } from '@/domain/compatibility';
import { Avatar, Badge, Card } from '@/shared/ui';
import type { ProfileDraft } from '../types';
import {
  ACADEMIC_YEAR_LABELS,
  formatResidenceShortName,
  GUESTS_LABELS,
  NOISE_LABELS,
  SLEEP_LABELS,
  WEIGHT_FIELDS,
} from '../utils/profile-validation';

export interface ProfilePreviewCardProps {
  draft: ProfileDraft;
  emailVerified: boolean;
  isPaused: boolean;
}

export function ProfilePreviewCard({ draft, emailVerified, isPaused }: ProfilePreviewCardProps) {
  const displayName = draft.fullName.trim() || 'Your Name';
  const displayMajor = draft.major.trim() || 'Undeclared major';
  const primaryResidence = draft.preferredResidences[0]
    ? formatResidenceShortName(draft.preferredResidences[0])
    : 'No residence selected';
  const secondaryDorms = draft.preferredResidences
    .slice(1)
    .map((id) => formatResidenceShortName(id));
  const normalizedWeights = normalizeWeights(draft.weights);

  const habitTiles = [
    { label: 'Sleep', value: SLEEP_LABELS[draft.sleepSchedule] },
    { label: 'Cleanliness', value: `${draft.cleanliness}/5` },
    { label: 'Noise', value: NOISE_LABELS[draft.noiseLevel] },
    { label: 'Guests', value: GUESTS_LABELS[draft.guestsPolicy] },
  ];

  return (
    <Card
      as="article"
      aria-label="Discover profile preview"
      className="border-etown-gray/80 bg-surface space-y-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="text-etown-blue h-4 w-4" aria-hidden="true" />
          <h2 className="font-display text-etown-navy text-sm font-bold tracking-wide uppercase">
            Discover Profile Preview
          </h2>
        </div>
        <span className="text-ink-muted text-xs font-medium">
          {isPaused ? 'Paused in Discover' : 'Visible to Blue Jays'}
        </span>
      </div>

      <div className="flex items-start gap-3.5">
        <Avatar name={displayName} src={draft.avatarUrl.trim() || undefined} size="lg" />
        <div className="min-w-0 space-y-1">
          <p className="font-display text-etown-navy truncate text-xl font-bold">{displayName}</p>
          <p className="text-ink-muted text-sm font-medium">
            {ACADEMIC_YEAR_LABELS[draft.academicYear]} · {displayMajor}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {emailVerified ? <Badge variant="verified" /> : null}
            <Badge variant="residence">{primaryResidence}</Badge>
          </div>
        </div>
      </div>

      {secondaryDorms.length > 0 ? (
        <p className="text-ink-muted text-xs font-medium">
          Also open to: <span className="text-etown-navy">{secondaryDorms.join(', ')}</span>
        </p>
      ) : null}

      <p className="text-ink text-sm leading-relaxed">
        {draft.bio.trim() ||
          'Add a short bio sharing your study habits and preferred campus community.'}
      </p>

      <div className="grid grid-cols-2 gap-2.5" aria-label="Living habit summary">
        {habitTiles.map((tile) => (
          <div key={tile.label} className="border-etown-gray/60 bg-canvas rounded-xl border p-2.5">
            <p className="text-ink-muted text-[11px] font-semibold tracking-wide uppercase">
              {tile.label}
            </p>
            <p className="text-etown-navy mt-0.5 truncate text-xs font-semibold">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 pt-3">
        <p className="text-ink-muted text-xs font-semibold">Ranking priority weights</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {WEIGHT_FIELDS.map((field) => (
            <Badge key={field.key} variant="neutral">
              {field.shortLabel}: {Math.round(normalizedWeights[field.key] * 100)}%
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
