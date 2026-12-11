import Link from 'next/link';
import { ArrowLeft, Info, UserMinus } from 'lucide-react';
import type { MutualMatch } from '@/domain/match';
import { Avatar, Badge, Button, Card } from '@/shared/ui';
import { formatPeerSummary, getPrimaryResidenceShortName } from '../utils/chat-formatters';

export interface ChatHeaderProps {
  match: MutualMatch;
  onOpenProfile: () => void;
  onOpenUnmatch: () => void;
}

export function ChatHeader({ match, onOpenProfile, onOpenUnmatch }: ChatHeaderProps) {
  const { peer } = match;
  const primaryResidence = getPrimaryResidenceShortName(peer);

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <Link
          href="/matches"
          className="text-jay-sky hover:text-etown-navy focus-visible:outline-jay-sky -ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 [&>svg]:shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Matches
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenProfile}>
            <Info className="h-4 w-4" aria-hidden="true" />
            View Profile
          </Button>
          <Button variant="secondary" size="sm" onClick={onOpenUnmatch}>
            <UserMinus className="h-4 w-4" aria-hidden="true" />
            Unmatch
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <Avatar name={peer.fullName} src={peer.avatarUrl} size="md" />
          <div>
            <h1 className="font-display text-etown-navy text-xl font-bold">{peer.fullName}</h1>
            <p className="text-ink-muted text-sm">{formatPeerSummary(peer)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="verified" />
          <Badge variant="compatibility" score={match.compatibilityScore} />
          <Badge variant="residence">{primaryResidence}</Badge>
        </div>
      </div>
    </Card>
  );
}
