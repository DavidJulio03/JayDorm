import Image from 'next/image';
import { Building2, Moon, Sparkles, Volume2 } from 'lucide-react';
import { normalizeWeights } from '@/domain/compatibility';
import { Badge, Card, isRenderableImageSrc } from '@/shared/ui';
import type { ProfileDraft } from '../types';
import {
  ACADEMIC_YEAR_LABELS,
  formatResidenceShortName,
  GUESTS_LABELS,
  NOISE_LABELS,
  SLEEP_LABELS,
  WEIGHT_FIELDS,
} from '../utils/profile-validation';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''}`.toUpperCase();
}

export interface ProfilePreviewCardProps {
  draft: ProfileDraft;
  emailVerified: boolean;
  isPaused: boolean;
}

export function ProfilePreviewCard({ draft, emailVerified, isPaused }: ProfilePreviewCardProps) {
  const displayName = draft.fullName.trim() || 'Your Name';
  const displayMajor = draft.major.trim() || 'Undeclared major';
  const avatarSrc = isRenderableImageSrc(draft.avatarUrl) ? draft.avatarUrl.trim() : null;
  const primaryResidence = draft.preferredResidences[0]
    ? formatResidenceShortName(draft.preferredResidences[0])
    : 'No residence selected';
  const secondaryDorms = draft.preferredResidences
    .slice(1)
    .map((id) => formatResidenceShortName(id));
  const normalizedWeights = normalizeWeights(draft.weights);

  const habitTiles = [
    { label: 'Sleep', value: SLEEP_LABELS[draft.sleepSchedule], icon: Moon },
    { label: 'Cleanliness', value: `${draft.cleanliness}/5`, icon: Sparkles },
    { label: 'Noise', value: NOISE_LABELS[draft.noiseLevel], icon: Volume2 },
    { label: 'Residence', value: primaryResidence, icon: Building2 },
  ];

  return (
    <Card
      as="article"
      aria-label="Discover profile preview"
      className="overflow-hidden border-white/12 p-0 sm:p-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="text-jay-sky h-4 w-4 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-etown-navy text-xs font-bold tracking-wide uppercase">
            Discover Profile Preview
          </h2>
        </div>
        <span className="text-ink-muted text-xs font-medium">
          {isPaused ? 'Paused in Discover' : 'Visible to Blue Jays'}
        </span>
      </div>

      <div className="bg-surface-elevated relative aspect-[4/3] w-full overflow-hidden">
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={displayName}
            fill
            unoptimized
            className="object-cover object-top"
          />
        ) : (
          <div
            role="img"
            aria-label={displayName}
            className="from-etown-blue/40 via-surface-elevated to-canvas font-display text-etown-navy flex h-full w-full items-center justify-center bg-gradient-to-br text-5xl font-extrabold tracking-tight"
          >
            {getInitials(displayName)}
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070d] via-[#05070d]/40 to-black/40"
        />

        {emailVerified ? (
          <div className="absolute top-3.5 left-4">
            <Badge
              variant="verified"
              className="border-jay-sky/45 bg-surface/90 text-etown-navy shadow-md"
            />
          </div>
        ) : null}

        <div className="absolute inset-x-4 bottom-3.5 space-y-0.5">
          <p className="font-display truncate text-xl font-extrabold text-white drop-shadow-sm">
            {displayName}
          </p>
          <p className="truncate text-xs font-medium text-slate-200">
            {ACADEMIC_YEAR_LABELS[draft.academicYear]} · {displayMajor}
          </p>
        </div>
      </div>

      <div className="space-y-3.5 p-4">
        <div className="grid grid-cols-2 gap-2.5" aria-label="Living habit summary">
          {habitTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div key={tile.label} className="glass-surface rounded-2xl px-3 py-2.5">
                <p className="text-ink-muted inline-flex items-center gap-1.5 text-[11px] font-medium">
                  <Icon className="text-jay-sky h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {tile.label}
                </p>
                <p className="text-etown-navy mt-1 truncate text-xs font-semibold">{tile.value}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="glass-surface text-etown-navy rounded-full px-2.5 py-0.5 font-medium">
            {GUESTS_LABELS[draft.guestsPolicy]}
          </span>
          {secondaryDorms.length > 0 ? (
            <span className="text-ink-muted font-medium">
              Also open to: <span className="text-etown-navy">{secondaryDorms.join(', ')}</span>
            </span>
          ) : null}
        </div>

        <p className="text-ink text-xs leading-relaxed">
          {draft.bio.trim() ||
            'Add a short bio sharing your study habits and preferred campus community.'}
        </p>

        <div className="border-t border-white/10 pt-3">
          <p className="text-ink-muted text-xs font-semibold">Ranking priority weights</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {WEIGHT_FIELDS.map((field) => (
              <Badge key={field.key} variant="neutral">
                {field.shortLabel}: {Math.round(normalizedWeights[field.key] * 100)}%
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
