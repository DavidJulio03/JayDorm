import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import type { MutualMatch } from '@/domain/match';
import { getResidenceById } from '@/domain/residence';
import type { AcademicYear } from '@/domain/student';
import { Avatar, Badge, Card } from '@/shared/ui';

const ACADEMIC_YEAR_LABELS: Record<AcademicYear, string> = {
  freshman: 'Freshman',
  sophomore: 'Sophomore',
  junior: 'Junior',
  senior: 'Senior',
  grad: 'Graduate',
};

export interface MatchListCardProps {
  match: MutualMatch;
}

export function MatchListCard({ match }: MatchListCardProps) {
  const { peer } = match;
  const primaryResidenceId = peer.habits.preferredResidences[0] ?? 'no-preference';
  const primaryResidence = getResidenceById(primaryResidenceId).shortName;
  const academicYear = ACADEMIC_YEAR_LABELS[peer.academicYear];
  const highlights = match.sharedHighlights.slice(0, 3);

  return (
    <Card
      as="article"
      aria-label={`Mutual match with ${peer.fullName}`}
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <Avatar name={peer.fullName} src={peer.avatarUrl} size="md" />

        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h2 className="font-display text-etown-navy truncate text-lg font-bold">
              {peer.fullName}
            </h2>
            <p className="text-ink-muted text-sm">
              {academicYear} &middot; {peer.major}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verified" />
            <Badge variant="compatibility" score={match.compatibilityScore} />
            <Badge variant="residence">{primaryResidence}</Badge>
            {match.unreadCount > 0 ? (
              <span className="bg-etown-blue inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold text-white">
                {match.unreadCount} unread
              </span>
            ) : null}
          </div>

          {highlights.length > 0 ? (
            <ul aria-label="Shared compatibility highlights" className="flex flex-wrap gap-1.5">
              {highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="glass-surface text-etown-navy rounded-full px-2.5 py-0.5 text-xs font-medium"
                >
                  {highlight}
                </li>
              ))}
            </ul>
          ) : null}

          <p className="text-ink-muted truncate text-sm">
            {match.lastMessagePreview ?? 'Mutual match unlocked! Start the conversation.'}
          </p>
        </div>
      </div>

      <Link
        href={`/chat/${match.matchId}`}
        aria-label={`Open chat with ${peer.fullName}`}
        className="bg-etown-blue hover:bg-etown-blue-hover focus-visible:outline-jay-sky inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        Open Chat
      </Link>
    </Card>
  );
}
