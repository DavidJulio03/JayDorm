import { Heart, Home, X } from 'lucide-react';
import type { DiscoverCandidate } from '@/domain/compatibility';
import { Avatar, Badge, Button, Modal } from '@/shared/ui';
import {
  ACADEMIC_YEAR_LABELS,
  CLEANLINESS_LABELS,
  formatResidenceList,
  GUESTS_POLICY_LABELS,
  NOISE_LEVEL_LABELS,
  SLEEP_SCHEDULE_LABELS,
} from '../utils/habit-labels';
import { CompatibilityBreakdownPanel } from './compatibility-breakdown-panel';

export interface CandidateDetailModalProps {
  candidate: DiscoverCandidate | null;
  isSubmitting: boolean;
  onClose: () => void;
  onPass: () => void;
  onLike: () => void;
}

export function CandidateDetailModal({
  candidate,
  isSubmitting,
  onClose,
  onPass,
  onLike,
}: CandidateDetailModalProps) {
  const title = candidate ? `${candidate.profile.fullName} — Profile` : 'Candidate profile';

  return (
    <Modal isOpen={Boolean(candidate)} onClose={onClose} title={title} className="max-w-xl">
      {candidate ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar
                name={candidate.profile.fullName}
                src={candidate.profile.avatarUrl}
                size="md"
              />
              <div>
                <p className="text-etown-navy text-sm font-semibold">
                  {ACADEMIC_YEAR_LABELS[candidate.profile.academicYear]} · {candidate.profile.major}
                </p>
                {candidate.profile.emailVerified ? (
                  <Badge variant="verified" className="mt-1" />
                ) : null}
              </div>
            </div>
            <Badge variant="compatibility" score={candidate.compatibility.totalScore} />
          </div>

          <p className="text-ink text-sm leading-relaxed">{candidate.profile.bio}</p>

          <div className="glass-surface rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5">
              <Home className="text-jay-sky h-4 w-4" aria-hidden="true" />
              <h3 className="text-etown-navy text-xs font-bold tracking-wide uppercase">
                Preferred Elizabethtown Residences
              </h3>
            </div>
            <ol className="text-etown-navy mt-2 list-decimal space-y-1 pl-5 text-sm font-medium">
              {formatResidenceList(candidate.profile.habits.preferredResidences).map(
                (residenceName) => (
                  <li key={residenceName}>{residenceName}</li>
                ),
              )}
            </ol>
          </div>

          <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="glass-surface rounded-xl p-3">
              <dt className="text-ink-muted text-xs font-semibold uppercase">Sleep & Lighting</dt>
              <dd className="text-etown-navy mt-0.5 text-sm font-semibold">
                {SLEEP_SCHEDULE_LABELS[candidate.profile.habits.sleepSchedule]}
                {candidate.profile.habits.lightAndAlarmSensitive
                  ? ' · Sensitive to lights/alarms'
                  : ' · Flexible with lights/alarms'}
              </dd>
            </div>
            <div className="glass-surface rounded-xl p-3">
              <dt className="text-ink-muted text-xs font-semibold uppercase">Cleanliness</dt>
              <dd className="text-etown-navy mt-0.5 text-sm font-semibold">
                {CLEANLINESS_LABELS[candidate.profile.habits.cleanliness]}
              </dd>
            </div>
            <div className="glass-surface rounded-xl p-3">
              <dt className="text-ink-muted text-xs font-semibold uppercase">Noise Level</dt>
              <dd className="text-etown-navy mt-0.5 text-sm font-semibold">
                {NOISE_LEVEL_LABELS[candidate.profile.habits.noiseLevel]}
              </dd>
            </div>
            <div className="glass-surface rounded-xl p-3">
              <dt className="text-ink-muted text-xs font-semibold uppercase">Guests Policy</dt>
              <dd className="text-etown-navy mt-0.5 text-sm font-semibold">
                {GUESTS_POLICY_LABELS[candidate.profile.habits.guestsPolicy]}
              </dd>
            </div>
          </dl>

          <CompatibilityBreakdownPanel
            candidateName={candidate.profile.fullName}
            compatibility={candidate.compatibility}
          />

          <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-3">
            <Button variant="secondary" size="sm" onClick={onPass} disabled={isSubmitting}>
              <X className="text-etown-red h-4 w-4" aria-hidden="true" />
              Pass
            </Button>
            <Button variant="match" size="sm" onClick={onLike} isLoading={isSubmitting}>
              <Heart className="h-4 w-4" aria-hidden="true" />
              Like
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
