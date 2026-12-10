'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { canOpenMatchChat, type MutualMatch } from '@/domain/match';
import { useSession } from '@/lib/session';
import type { MatchesStatus } from '../types';

interface LoadState {
  key: string;
  items: MutualMatch[];
  error: string | null;
}

function resolveMatchesStatus(
  isLoading: boolean,
  error: string | null,
  count: number,
): MatchesStatus {
  if (isLoading) {
    return 'loading';
  }
  if (error) {
    return 'error';
  }
  return count === 0 ? 'empty' : 'ready';
}

function filterAndSortMatches(matches: readonly MutualMatch[]): MutualMatch[] {
  return matches
    .filter((match) => canOpenMatchChat(match).allowed)
    .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
}

export function useMatchesList() {
  const { repositories, student } = useSession();
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>({
    key: '',
    items: [],
    error: null,
  });

  const requestKey = useMemo(
    () => JSON.stringify({ studentId: student?.id ?? null, reloadNonce }),
    [student?.id, reloadNonce],
  );

  useEffect(() => {
    if (!student) {
      return;
    }

    let cancelled = false;

    async function fetchMatches() {
      try {
        const items = await repositories.matchChat.getMatches();
        if (!cancelled) {
          setLoadState({ key: requestKey, items: filterAndSortMatches(items), error: null });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Unable to load your mutual matches right now.';
          setLoadState({ key: requestKey, items: [], error: message });
        }
      }
    }

    void fetchMatches();
    return () => {
      cancelled = true;
    };
  }, [student, repositories, requestKey]);

  const isLoading = Boolean(student) && loadState.key !== requestKey;
  const matches = isLoading ? [] : loadState.items;
  const loadError = isLoading ? null : loadState.error;
  const status = resolveMatchesStatus(isLoading, loadError, matches.length);

  const retryLoad = useCallback(() => {
    setReloadNonce((current) => current + 1);
  }, []);

  return {
    status,
    matches,
    loadError,
    retryLoad,
  };
}
