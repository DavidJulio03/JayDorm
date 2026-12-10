'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DiscoverCandidate } from '@/domain/compatibility';
import type { MutualMatch, SwipeDecision } from '@/domain/match';
import { useSession } from '@/lib/session';
import {
  DEFAULT_DISCOVER_FILTERS,
  hasActiveFilters,
  toRepositoryFilters,
  type DiscoverFilterState,
  type DiscoverStatus,
} from '../types';

interface LoadState {
  key: string;
  items: DiscoverCandidate[];
  error: string | null;
}

function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  return (
    tagName === 'INPUT' ||
    tagName === 'SELECT' ||
    tagName === 'TEXTAREA' ||
    target.isContentEditable
  );
}

function resolveDiscoverStatus(
  isLoading: boolean,
  error: string | null,
  count: number,
): DiscoverStatus {
  if (isLoading) {
    return 'loading';
  }
  if (error) {
    return 'error';
  }
  return count === 0 ? 'empty' : 'ready';
}

export function useDiscoverDeck() {
  const { repositories, student } = useSession();
  const [filters, setFilters] = useState<DiscoverFilterState>(DEFAULT_DISCOVER_FILTERS);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>({
    key: '',
    items: [],
    error: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [lastSwipeDirection, setLastSwipeDirection] = useState<SwipeDecision | null>(null);
  const [detailCandidate, setDetailCandidate] = useState<DiscoverCandidate | null>(null);
  const [activeMatch, setActiveMatch] = useState<MutualMatch | null>(null);

  const requestKey = useMemo(
    () =>
      JSON.stringify({
        studentId: student?.id ?? null,
        habits: student?.habits ?? null,
        weights: student?.weights ?? null,
        filters,
        reloadNonce,
      }),
    [student, filters, reloadNonce],
  );

  useEffect(() => {
    if (!student) {
      return;
    }

    let cancelled = false;

    async function fetchCandidates() {
      try {
        const items = await repositories.discover.getCandidates(toRepositoryFilters(filters));
        if (!cancelled) {
          setLoadState({ key: requestKey, items, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Unable to load roommate recommendations right now.';
          setLoadState({ key: requestKey, items: [], error: message });
        }
      }
    }

    void fetchCandidates();
    return () => {
      cancelled = true;
    };
  }, [student, repositories, filters, requestKey]);

  const isLoading = Boolean(student) && loadState.key !== requestKey;
  const candidates = isLoading ? [] : loadState.items;
  const loadError = isLoading ? null : loadState.error;
  const activeCandidate = candidates[0] ?? null;
  const nextCandidate = candidates[1] ?? null;
  const status = resolveDiscoverStatus(isLoading, loadError, candidates.length);

  const retryLoad = useCallback(() => {
    setActionError(null);
    setReloadNonce((current) => current + 1);
  }, []);

  const resetFilters = useCallback(() => {
    setActionError(null);
    setFilters(DEFAULT_DISCOVER_FILTERS);
  }, []);

  const handleSwipe = useCallback(
    async (decision: SwipeDecision) => {
      if (!activeCandidate || isSubmitting) {
        return;
      }

      const swipedId = activeCandidate.profile.id;
      setIsSubmitting(true);
      setActionError(null);
      setLastSwipeDirection(decision);

      try {
        const result = await repositories.discover.submitSwipe(swipedId, decision);
        setLoadState((previous) => ({
          ...previous,
          items: previous.items.filter((candidate) => candidate.profile.id !== swipedId),
        }));
        setDetailCandidate((current) => (current?.profile.id === swipedId ? null : current));
        if (result.isMutualMatch && result.match) {
          setActiveMatch(result.match);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not save your decision. Please try again.';
        setActionError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeCandidate, isSubmitting, repositories],
  );

  const openActiveDetails = useCallback(() => {
    if (activeCandidate) {
      setDetailCandidate(activeCandidate);
    }
  }, [activeCandidate]);

  const closeDetails = useCallback(() => {
    setDetailCandidate(null);
  }, []);

  const closeMatchModal = useCallback(() => {
    setActiveMatch(null);
  }, []);

  useEffect(() => {
    const shortcutsEnabled =
      !isLoading && Boolean(activeCandidate) && !isSubmitting && !detailCandidate && !activeMatch;

    if (!shortcutsEnabled) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isEditableKeyboardTarget(event.target)) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        void handleSwipe('pass');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        void handleSwipe('like');
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openActiveDetails();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isLoading,
    activeCandidate,
    isSubmitting,
    detailCandidate,
    activeMatch,
    handleSwipe,
    openActiveDetails,
  ]);

  return {
    status,
    candidates,
    activeCandidate,
    nextCandidate,
    filters,
    setFilters,
    hasFiltersApplied: hasActiveFilters(filters),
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
  };
}
