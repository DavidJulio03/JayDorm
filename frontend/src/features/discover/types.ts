import type { ResidenceId } from '@/domain/residence';
import type { AcademicYear } from '@/domain/student';
import type { DiscoverFilters } from '@/lib/repositories';

export type DiscoverStatus = 'loading' | 'ready' | 'empty' | 'error';

export type MinScoreFilter = 'all' | '70' | '85';

export interface DiscoverFilterState {
  residence: ResidenceId | 'all';
  year: AcademicYear | 'all';
  minScore: MinScoreFilter;
}

export const DEFAULT_DISCOVER_FILTERS: DiscoverFilterState = {
  residence: 'all',
  year: 'all',
  minScore: 'all',
};

export function toRepositoryFilters(filters: DiscoverFilterState): DiscoverFilters {
  const result: DiscoverFilters = {};

  if (filters.residence !== 'all') {
    result.residence = filters.residence;
  }
  if (filters.year !== 'all') {
    result.year = filters.year;
  }
  if (filters.minScore !== 'all') {
    result.minScore = Number(filters.minScore);
  }

  return result;
}

export function hasActiveFilters(filters: DiscoverFilterState): boolean {
  return filters.residence !== 'all' || filters.year !== 'all' || filters.minScore !== 'all';
}
