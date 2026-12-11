'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Compass, MessageSquareHeart, SlidersHorizontal } from 'lucide-react';
import type { DiscoverCandidate } from '@/domain/compatibility';
import type { SwipeDecision } from '@/domain/match';
import { Button, Card, EmptyState, Skeleton } from '@/shared/ui';
import { useDiscoverDeck } from '../hooks/use-discover-deck';
import type { DiscoverStatus } from '../types';
import { CandidateDetailModal } from './candidate-detail-modal';
import { DiscoverFiltersBar } from './discover-filters-bar';
import { MatchCelebrationModal } from './match-celebration-modal';
import { SwipeDeck } from './swipe-deck';

function DiscoverLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading roommate candidates">
      <Card className="overflow-hidden border-white/12 p-0 sm:p-0">
        <Skeleton className="aspect-[4/4.2] w-full rounded-none" />
        <div className="grid grid-cols-2 gap-2.5 p-4">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
        </div>
      </Card>
    </div>
  );
}

function DiscoverExhaustedCard() {
  return (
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
  );
}

function getLiveAnnouncement(
  activeCandidate: DiscoverCandidate | null,
  status: DiscoverStatus,
): string {
  if (activeCandidate) {
    return `Showing ${activeCandidate.profile.fullName}, ${activeCandidate.compatibility.totalScore}% Match.`;
  }
  if (status === 'empty') {
    return 'No remaining roommate candidates in this view.';
  }
  return '';
}

interface DiscoverBodyProps {
  status: DiscoverStatus;
  hasFiltersApplied: boolean;
  loadError: string | null;
  activeCandidate: DiscoverCandidate | null;
  nextCandidate: DiscoverCandidate | null;
  lastSwipeDirection: SwipeDecision | null;
  isSubmitting: boolean;
  actionError: string | null;
  onRetryLoad: () => void;
  onResetFilters: () => void;
  onPass: () => void;
  onLike: () => void;
  onOpenDetails: () => void;
}

function DiscoverBody({
  status,
  hasFiltersApplied,
  loadError,
  activeCandidate,
  nextCandidate,
  lastSwipeDirection,
  isSubmitting,
  actionError,
  onRetryLoad,
  onResetFilters,
  onPass,
  onLike,
  onOpenDetails,
}: DiscoverBodyProps) {
  if (status === 'loading') {
    return <DiscoverLoadingSkeleton />;
  }
  if (status === 'error') {
    return (
      <EmptyState
        title="Couldn't load roommates"
        description={loadError ?? 'We hit a temporary problem loading your compatibility queue.'}
        icon={<AlertTriangle className="text-etown-red h-8 w-8" aria-hidden="true" />}
        actionLabel="Try again"
        onAction={onRetryLoad}
      />
    );
  }
  if (status === 'empty') {
    if (!hasFiltersApplied) {
      return <DiscoverExhaustedCard />;
    }
    return (
      <EmptyState
        title="No roommates match these filters"
        description="Try widening your preferred Elizabethtown residence, academic year, or minimum match threshold."
        icon={<SlidersHorizontal className="text-jay-sky h-8 w-8" aria-hidden="true" />}
        actionLabel="Reset filters"
        onAction={onResetFilters}
      />
    );
  }
  if (!activeCandidate) {
    return null;
  }

  return (
    <SwipeDeck
      candidate={activeCandidate}
      hasNextCandidate={Boolean(nextCandidate)}
      lastSwipeDirection={lastSwipeDirection}
      isSubmitting={isSubmitting}
      actionError={actionError}
      onPass={onPass}
      onLike={onLike}
      onOpenDetails={onOpenDetails}
    />
  );
}

export function DiscoverWorkspace() {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const filtersPanelId = useId();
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
    <section aria-labelledby="discover-heading" className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1
            id="discover-heading"
            className="font-display text-etown-navy text-2xl font-bold tracking-tight"
          >
            Discover Blue Jay Roommates
          </h1>
          <p className="text-ink-muted text-xs">
            Ranked automatically by living compatibility for @etown.edu
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          aria-expanded={isFiltersOpen}
          aria-controls={filtersPanelId}
          onClick={() => setIsFiltersOpen((prev) => !prev)}
        >
          <SlidersHorizontal className="text-jay-sky h-4 w-4" aria-hidden="true" />
          Filters
          {hasFiltersApplied ? (
            <span aria-label="Active filters" className="bg-jay-sky h-2 w-2 rounded-full" />
          ) : null}
        </Button>
      </div>

      {isFiltersOpen ? (
        <div id={filtersPanelId}>
          <DiscoverFiltersBar
            filters={filters}
            totalCount={candidates.length}
            isLoading={status === 'loading'}
            onChange={setFilters}
            onReset={resetFilters}
          />
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {getLiveAnnouncement(activeCandidate, status)}
      </p>

      <DiscoverBody
        status={status}
        hasFiltersApplied={hasFiltersApplied}
        loadError={loadError}
        activeCandidate={activeCandidate}
        nextCandidate={nextCandidate}
        lastSwipeDirection={lastSwipeDirection}
        isSubmitting={isSubmitting}
        actionError={actionError}
        onRetryLoad={retryLoad}
        onResetFilters={resetFilters}
        onPass={() => void handleSwipe('pass')}
        onLike={() => void handleSwipe('like')}
        onOpenDetails={openActiveDetails}
      />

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
