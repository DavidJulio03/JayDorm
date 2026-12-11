import Link from 'next/link';
import { MessageSquare, Sparkles } from 'lucide-react';
import type { MutualMatch } from '@/domain/match';
import { Avatar, Badge, Button, Modal } from '@/shared/ui';

export interface MatchCelebrationModalProps {
  match: MutualMatch | null;
  onKeepExploring: () => void;
}

export function MatchCelebrationModal({ match, onKeepExploring }: MatchCelebrationModalProps) {
  return (
    <Modal
      isOpen={Boolean(match)}
      onClose={onKeepExploring}
      title="It's a Mutual Match!"
      className="max-w-md"
    >
      {match ? (
        <div className="space-y-4">
          <div className="border-match-high/30 bg-match-high/10 flex items-center gap-3 rounded-2xl border p-4">
            <Avatar name={match.peer.fullName} src={match.peer.avatarUrl} size="lg" />
            <div className="min-w-0">
              <p className="font-display text-etown-navy truncate text-lg font-bold">
                {match.peer.fullName}
              </p>
              <p className="text-ink-muted text-xs font-medium">{match.peer.major}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="compatibility" score={match.compatibilityScore} />
                {match.peer.emailVerified ? <Badge variant="verified" /> : null}
              </div>
            </div>
          </div>

          <p className="text-ink text-sm leading-relaxed">
            You and <span className="text-etown-navy font-semibold">{match.peer.fullName}</span>{' '}
            both liked each other&apos;s living profile. Chat is now unlocked!
          </p>

          {match.sharedHighlights.length > 0 ? (
            <div className="border-etown-gray/50 bg-canvas rounded-xl border p-3.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="text-jay-sky h-4 w-4" aria-hidden="true" />
                <h3 className="text-etown-navy text-xs font-bold tracking-wide uppercase">
                  Shared Highlights
                </h3>
              </div>
              <ul className="text-ink-muted mt-2 list-disc space-y-1 pl-4 text-xs">
                {match.sharedHighlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <Link
              href={`/chat/${match.matchId}`}
              className="bg-match-solid focus-visible:outline-jay-sky inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300/20 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Send a Message
            </Link>

            <Button
              variant="secondary"
              onClick={onKeepExploring}
              className="flex-1 sm:flex-initial"
            >
              Keep Exploring
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
