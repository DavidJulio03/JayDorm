import { ETOWN_RESIDENCES, type ResidenceId } from '@/domain/residence';
import type { AcademicYear } from '@/domain/student';
import { Button, Card, Select, type SelectOption } from '@/shared/ui';
import { hasActiveFilters, type DiscoverFilterState, type MinScoreFilter } from '../types';
import { ACADEMIC_YEAR_LABELS } from '../utils/habit-labels';

export interface DiscoverFiltersBarProps {
  filters: DiscoverFilterState;
  totalCount: number;
  isLoading: boolean;
  onChange: (nextFilters: DiscoverFilterState) => void;
  onReset: () => void;
}

const RESIDENCE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Etown residences' },
  ...ETOWN_RESIDENCES.filter((residence) => residence.id !== 'no-preference').map((residence) => ({
    value: residence.id,
    label: residence.name,
  })),
];

const YEAR_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All academic years' },
  ...(Object.entries(ACADEMIC_YEAR_LABELS) as Array<[AcademicYear, string]>).map(
    ([value, label]) => ({ value, label }),
  ),
];

const MIN_SCORE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All compatibility scores' },
  { value: '70', label: '70%+ Match' },
  { value: '85', label: '85%+ Match' },
];

export function DiscoverFiltersBar({
  filters,
  totalCount,
  isLoading,
  onChange,
  onReset,
}: DiscoverFiltersBarProps) {
  const filtersActive = hasActiveFilters(filters);
  const countLabel = isLoading
    ? 'Ranking verified @etown.edu roommates...'
    : `Showing ${totalCount} ranked ${totalCount === 1 ? 'candidate' : 'candidates'}`;

  return (
    <Card as="section" aria-label="Filter roommate candidates" className="rounded-2xl p-4 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Select
          label="Preferred residence"
          value={filters.residence}
          options={RESIDENCE_OPTIONS}
          onChange={(event) =>
            onChange({
              ...filters,
              residence: event.target.value as ResidenceId | 'all',
            })
          }
        />

        <Select
          label="Academic year"
          value={filters.year}
          options={YEAR_OPTIONS}
          onChange={(event) =>
            onChange({
              ...filters,
              year: event.target.value as AcademicYear | 'all',
            })
          }
        />

        <Select
          label="Minimum match"
          value={filters.minScore}
          options={MIN_SCORE_OPTIONS}
          onChange={(event) =>
            onChange({
              ...filters,
              minScore: event.target.value as MinScoreFilter,
            })
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <p className="text-ink-muted text-xs font-medium">{countLabel}</p>
        {filtersActive && totalCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset filters
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
