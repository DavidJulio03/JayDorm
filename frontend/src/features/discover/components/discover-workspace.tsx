'use client';

import Link from 'next/link';
import { AlertTriangle, Compass, MessageSquareHeart, SlidersHorizontal } from 'lucide-react';
import { Badge, Card, EmptyState, Skeleton } from '@/shared/ui';
import { useDiscoverDeck } from '../hooks/use-discover-deck';
import { CandidateDetailModal } from './candidate-detail-modal';
import { CompatibilityBreakdownPanel } from './compatibility-breakdown-panel';
import { DiscoverFiltersBar } from './discover-filters-bar';
import { MatchCelebrationModal } from './match-celebration-modal';
import { SwipeDeck } from './swipe-deck';

function DiscoverLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading roommate candidates"
      className="grid gap-6 lg:grid-cols-12"
    >
      <Card className="space-y-4 lg:col-span-7">
        <div className="flex items-center gap-3.5">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-2 gap-2.5">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </Card>
      <Card className="space-y-3 lg:col-span-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </Card>
    </div>
  );
}

export function DiscoverWorkspace() {
  const {
    status,
    candidates,
    activeCandidate,
    nextCandidate,
    filters,
    setFilters,
    hasFiltersApplied,
    loadError,
    actionError,
    isSubmitting,
    lastSwipeDirection,
    detailCandidate,
    activeMatch,
    retryLoad,
    resetFilters,
    handleSwipe,
    openActiveDetails,
    closeDetails,
    closeMatchModal,
  } = useDiscoverDeck();

  return (
    <section aria-labelledby="discover-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="discover-heading" className="font-display text-etown-navy text-2xl font-bold">
            Discover Blue Jay Roommates
          </h1>
          <p className="text-ink-muted text-sm">
            Verified @etown.edu students automatically ranked from highest to lowest living
            compatibility.
          </p>
        </div>
        <Badge variant="verified" />
      </div>

      <DiscoverFiltersBar
        filters={filters}
        totalCount={candidates.length}
        isLoading={status === 'loading'}
        onChange={setFilters}
        onReset={resetFilters}
      />

      <p className="sr-only" aria-live="polite">
        {activeCandidate
          ? `Showing ${activeCandidate.profile.fullName}, ${activeCandidate.compatibility.totalScore}% Match.`
          : status === 'empty'
            ? 'No remaining roommate candidates in this view.'
            : ''}
      </p>

      {status === 'loading' ? <DiscoverLoadingSkeleton /> : null}

      {status === 'error' ? (
        <EmptyState
          title="Couldn't load roommates"
          description={loadError ?? 'We hit a temporary problem loading your compatibility queue.'}
          icon={<AlertTriangle className="text-etown-red h-8 w-8" aria-hidden="true" />}
          actionLabel="Try again"
          onAction={retryLoad}
        />
      ) : null}

      {status === 'empty' && hasFiltersApplied ? (
        <EmptyState
          title="No roommates match these filters"
          description="Try widening your preferred Elizabethtown residence, academic year, or minimum match threshold."
          icon={<SlidersHorizontal className="h-8 w-8" aria-hidden="true" />}
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : null}

      {status === 'empty' && !hasFiltersApplied ? (
        <Card className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <div className="text-jay-sky mb-3">
            <Compass className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-display text-etown-navy text-lg font-bold">
            You&apos;ve reviewed all available profiles
          </h2>
          <p className="text-ink-muted mt-1.5 max-w-md text-sm">
            Check your mutual matches to start chatting, or update your dorm habits in Profile to
            refresh compatibility scores.
          </p>
          <div className="mt-5">
            <Link
              href="/matches"
              className="bg-etown-blue hover:bg-etown-blue-hover focus-visible:outline-jay-sky inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
              View My Matches
            </Link>
          </div>
        </Card>
      ) : null}

      {status === 'ready' && activeCandidate ? (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SwipeDeck
              candidate={activeCandidate}
              nextCandidate={nextCandidate}
              lastSwipeDirection={lastSwipeDirection}
              isSubmitting={isSubmitting}
              actionError={actionError}
              onPass={() => void handleSwipe('pass')}
              onLike={() => void handleSwipe('like')}
              onOpenDetails={openActiveDetails}
            />
          </div>

          <div className="lg:col-span-5">
            <CompatibilityBreakdownPanel
              candidateName={activeCandidate.profile.fullName}
              compatibility={activeCandidate.compatibility}
            />
          </div>
        </div>
      ) : null}

      <CandidateDetailModal
        candidate={detailCandidate}
        isSubmitting={isSubmitting}
        onClose={closeDetails}
        onPass={() => void handleSwipe('pass')}
        onLike={() => void handleSwipe('like')}
      />

      <MatchCelebrationModal match={activeMatch} onKeepExploring={closeMatchModal} />
    </section>
  );
}
