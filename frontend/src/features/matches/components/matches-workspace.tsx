'use client';

import Link from 'next/link';
import { AlertTriangle, Compass, HeartHandshake } from 'lucide-react';
import { Badge, Card, EmptyState, Skeleton } from '@/shared/ui';
import { useMatchesList } from '../hooks/use-matches-list';
import { MatchListCard } from './match-list-card';

function MatchesLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading mutual matches" className="space-y-4">
      {[1, 2].map((item) => (
        <Card key={item} className="flex items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3.5">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-72" />
            </div>
          </div>
          <Skeleton className="h-11 w-28 rounded-xl" />
        </Card>
      ))}
    </div>
  );
}

export function MatchesWorkspace() {
  const { status, matches, loadError, retryLoad } = useMatchesList();

  return (
    <section aria-labelledby="matches-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="matches-heading" className="font-display text-etown-navy text-2xl font-bold">
            Mutual Matches
          </h1>
          <p className="text-ink-muted text-sm">
            Chat unlocks only when both verified @etown.edu students like each other.
          </p>
        </div>
        <Badge variant="verified" />
      </div>

      {status === 'loading' ? <MatchesLoadingSkeleton /> : null}

      {status === 'error' ? (
        <EmptyState
          title="Couldn't load your matches"
          description={loadError ?? 'We hit a temporary problem loading your mutual matches.'}
          icon={<AlertTriangle className="text-etown-red h-8 w-8" aria-hidden="true" />}
          actionLabel="Try again"
          onAction={retryLoad}
        />
      ) : null}

      {status === 'empty' ? (
        <Card className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <div className="border-jay-sky/25 bg-etown-blue/20 text-jay-sky mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border">
            <HeartHandshake className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-display text-etown-navy text-lg font-bold">No mutual matches yet</h2>
          <p className="text-ink-muted mt-1.5 max-w-md text-sm">
            Keep exploring compatible Elizabethtown College students in Discover. Once both of you
            like each other, your conversation opens right here.
          </p>
          <div className="mt-5">
            <Link
              href="/discover"
              className="bg-etown-blue hover:bg-etown-blue-hover focus-visible:outline-jay-sky inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(29,94,214,0.3)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 [&>svg]:shrink-0"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explore Discover
            </Link>
          </div>
        </Card>
      ) : null}

      {status === 'ready' ? (
        <div className="space-y-4">
          <p className="text-ink-muted text-sm font-medium">
            {matches.length} active mutual {matches.length === 1 ? 'match' : 'matches'}
          </p>
          <ul className="space-y-4">
            {matches.map((match) => (
              <li key={match.matchId}>
                <MatchListCard match={match} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
