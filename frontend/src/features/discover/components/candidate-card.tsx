import Image from 'next/image';
import { Building2, Moon, Sparkles, Volume2, type LucideIcon } from 'lucide-react';
import type { DimensionKey, DimensionStatus, DiscoverCandidate } from '@/domain/compatibility';
import { Badge, Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import { buildHabitChips } from '../utils/habit-labels';

export interface CandidateCardProps {
  candidate: DiscoverCandidate;
}

const CHIP_ICON_MAP: Record<DimensionKey, LucideIcon> = {
  sleep: Moon,
  cleanliness: Sparkles,
  noise: Volume2,
  residence: Building2,
};

const DOT_STATUS_CLASSES: Record<DimensionStatus, string> = {
  aligned: 'bg-match-high shadow-[0_0_8px_rgba(52,211,153,0.6)]',
  neutral: 'bg-match-mid shadow-[0_0_8px_rgba(251,191,36,0.5)]',
  friction: 'bg-etown-red shadow-[0_0_8px_rgba(248,113,113,0.5)]',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''}`.toUpperCase();
}

export function CandidateCard({ candidate }: CandidateCardProps) {
  const { profile, compatibility } = candidate;
  const chips = buildHabitChips(candidate);

  return (
    <Card
      as="article"
      aria-label={`${profile.fullName} roommate profile`}
      className="overflow-hidden border-white/12 p-0 sm:p-0"
    >
      <div className="bg-surface-elevated relative aspect-[4/4.2] w-full overflow-hidden">
        {profile.avatarUrl ? (
          <Image
            src={profile.avatarUrl}
            alt={profile.fullName}
            fill
            unoptimized
            priority
            className="object-cover object-top"
          />
        ) : (
          <div
            role="img"
            aria-label={profile.fullName}
            className="from-etown-blue/40 via-surface-elevated to-canvas font-display text-etown-navy flex h-full w-full items-center justify-center bg-gradient-to-br text-6xl font-extrabold tracking-tight"
          >
            {getInitials(profile.fullName)}
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070d] via-[#05070d]/30 to-black/40"
        />

        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          {profile.emailVerified ? (
            <Badge
              variant="verified"
              className="border-jay-sky/45 bg-surface/90 text-etown-navy shadow-md"
            />
          ) : (
            <span />
          )}

          <Badge
            variant="compatibility"
            score={compatibility.totalScore}
            className="bg-surface/90 text-etown-navy border-white/20 shadow-lg"
          />
        </div>

        <div className="absolute inset-x-5 bottom-4">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-3xl">
            {profile.fullName}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 p-4" aria-label="Key compatibility highlights">
        {chips.map((chip) => {
          const Icon = CHIP_ICON_MAP[chip.key];
          return (
            <div key={chip.key} className="glass-surface rounded-2xl px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted inline-flex items-center gap-1.5 text-xs font-medium">
                  <Icon className="text-jay-sky h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {chip.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn('h-2 w-2 shrink-0 rounded-full', DOT_STATUS_CLASSES[chip.status])}
                />
              </div>
              <p className="text-etown-navy mt-1 truncate text-sm font-semibold">{chip.value}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
