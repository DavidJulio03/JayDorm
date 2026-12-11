import type { MutualMatch } from '@/domain/match';
import { Avatar, Badge, Modal } from '@/shared/ui';
import {
  formatPeerSummary,
  getAllResidenceNames,
  GUESTS_LABELS,
  NOISE_LABELS,
  SLEEP_LABELS,
} from '../utils/chat-formatters';

export interface PeerProfileModalProps {
  match: MutualMatch;
  isOpen: boolean;
  onClose: () => void;
}

export function PeerProfileModal({ match, isOpen, onClose }: PeerProfileModalProps) {
  const { peer } = match;
  const residences = getAllResidenceNames(peer);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={peer.fullName}>
      <div className="space-y-4">
        <div className="flex items-center gap-3.5">
          <Avatar name={peer.fullName} src={peer.avatarUrl} size="md" />
          <div className="min-w-0 space-y-1.5">
            <p className="text-ink-muted text-sm font-medium">{formatPeerSummary(peer)}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="verified" />
              <Badge variant="compatibility" score={match.compatibilityScore} />
            </div>
          </div>
        </div>

        <p className="text-ink text-sm">{peer.bio}</p>

        <div>
          <h3 className="font-display text-etown-navy text-xs font-bold tracking-wide uppercase">
            Preferred Elizabethtown Residences
          </h3>
          <ol className="mt-2 space-y-1 text-sm">
            {residences.map((residenceName, index) => (
              <li key={residenceName} className="text-ink">
                <span className="text-jay-sky font-semibold">#{index + 1}</span> {residenceName}
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="glass-surface rounded-2xl p-3">
            <span className="text-ink-muted block">Sleep Schedule</span>
            <span className="text-etown-navy mt-0.5 block font-semibold">
              {SLEEP_LABELS[peer.habits.sleepSchedule]}
            </span>
          </div>
          <div className="glass-surface rounded-2xl p-3">
            <span className="text-ink-muted block">Cleanliness</span>
            <span className="text-etown-navy mt-0.5 block font-semibold">
              {peer.habits.cleanliness}/5
            </span>
          </div>
          <div className="glass-surface rounded-2xl p-3">
            <span className="text-ink-muted block">Noise Level</span>
            <span className="text-etown-navy mt-0.5 block font-semibold">
              {NOISE_LABELS[peer.habits.noiseLevel]}
            </span>
          </div>
          <div className="glass-surface rounded-2xl p-3">
            <span className="text-ink-muted block">Guests Policy</span>
            <span className="text-etown-navy mt-0.5 block font-semibold">
              {GUESTS_LABELS[peer.habits.guestsPolicy]}
            </span>
          </div>
        </div>

        {match.sharedHighlights.length > 0 ? (
          <div>
            <h3 className="font-display text-etown-navy text-xs font-bold tracking-wide uppercase">
              Shared Compatibility Highlights
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {match.sharedHighlights.map((highlight) => (
                <li key={highlight} className="text-ink-muted">
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
