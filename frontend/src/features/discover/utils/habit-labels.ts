import type { DimensionKey, DimensionStatus, DiscoverCandidate } from '@/domain/compatibility';
import { getResidenceById, getResidenceLabel, type ResidenceId } from '@/domain/residence';
import type { AcademicYear, GuestsPolicy, NoiseLevel, SleepSchedule } from '@/domain/student';

export const ACADEMIC_YEAR_LABELS: Record<AcademicYear, string> = {
  freshman: 'Freshman',
  sophomore: 'Sophomore',
  junior: 'Junior',
  senior: 'Senior',
  grad: 'Graduate',
};

export const SLEEP_SCHEDULE_LABELS: Record<SleepSchedule, string> = {
  'early-bird': 'Early Bird',
  balanced: 'Balanced',
  'night-owl': 'Night Owl',
};

export const NOISE_LEVEL_LABELS: Record<NoiseLevel, string> = {
  quiet: 'Quiet',
  moderate: 'Moderate',
  social: 'Social',
};

export const GUESTS_POLICY_LABELS: Record<GuestsPolicy, string> = {
  rarely: 'Rarely hosts guests',
  weekends: 'Weekend guests OK',
  anytime: 'Open to guests anytime',
};

export const CLEANLINESS_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '1/5 — Relaxed',
  2: '2/5 — Casual',
  3: '3/5 — Balanced Tidy',
  4: '4/5 — Tidy',
  5: '5/5 — Spotless',
};

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  sleep: 'Sleep Schedule',
  cleanliness: 'Cleanliness',
  noise: 'Noise & Guests',
  residence: 'Preferred Residence',
};

export const DIMENSION_STATUS_LABELS: Record<DimensionStatus, string> = {
  aligned: 'Aligned',
  neutral: 'Moderate',
  friction: 'Difference',
};

export interface HabitChipItem {
  key: DimensionKey;
  label: string;
  value: string;
  status: DimensionStatus;
}

export function formatPrimaryResidence(preferredResidences: readonly ResidenceId[]): string {
  const first = preferredResidences[0] ?? 'no-preference';
  return getResidenceById(first).shortName;
}

export function formatResidenceList(preferredResidences: readonly ResidenceId[]): string[] {
  return preferredResidences.map((residenceId) => getResidenceLabel(residenceId));
}

export function buildHabitChips(candidate: DiscoverCandidate): HabitChipItem[] {
  const { habits } = candidate.profile;
  const statusByKey = new Map<DimensionKey, DimensionStatus>(
    candidate.compatibility.dimensions.map((dimension) => [dimension.key, dimension.status]),
  );

  return [
    {
      key: 'sleep',
      label: 'Sleep',
      value: SLEEP_SCHEDULE_LABELS[habits.sleepSchedule],
      status: statusByKey.get('sleep') ?? 'neutral',
    },
    {
      key: 'cleanliness',
      label: 'Cleanliness',
      value: CLEANLINESS_LABELS[habits.cleanliness],
      status: statusByKey.get('cleanliness') ?? 'neutral',
    },
    {
      key: 'noise',
      label: 'Noise',
      value: NOISE_LEVEL_LABELS[habits.noiseLevel],
      status: statusByKey.get('noise') ?? 'neutral',
    },
    {
      key: 'residence',
      label: 'Dorm',
      value: formatPrimaryResidence(habits.preferredResidences),
      status: statusByKey.get('residence') ?? 'neutral',
    },
  ];
}
