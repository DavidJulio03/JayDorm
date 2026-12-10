import { getResidenceLabel } from '@/domain/residence';
import type { GuestsPolicy, LivingHabits, NoiseLevel, SleepSchedule } from '@/domain/student';
import type { DimensionBreakdown, DimensionStatus } from './types';

const SLEEP_LABELS: Record<SleepSchedule, string> = {
  'early-bird': 'Early Bird',
  balanced: 'Balanced',
  'night-owl': 'Night Owl',
};

export function scoreToStatus(score: number): DimensionStatus {
  if (score >= 75) {
    return 'aligned';
  }
  if (score >= 45) {
    return 'neutral';
  }
  return 'friction';
}

export function scoreSleep(a: LivingHabits, b: LivingHabits): DimensionBreakdown {
  let score = 15;
  if (a.sleepSchedule === b.sleepSchedule) {
    score = 100;
  } else if (a.sleepSchedule === 'balanced' || b.sleepSchedule === 'balanced') {
    score = 60;
  }

  if (a.lightAndAlarmSensitive !== b.lightAndAlarmSensitive && score > 15) {
    score -= 10;
  }

  const labelA = SLEEP_LABELS[a.sleepSchedule];
  const labelB = SLEEP_LABELS[b.sleepSchedule];
  const summary =
    a.sleepSchedule === b.sleepSchedule
      ? `Matching sleep schedule: ${labelA}`
      : `Sleep styles: ${labelA} vs ${labelB}`;

  return { key: 'sleep', score, status: scoreToStatus(score), summary };
}

export function scoreCleanliness(a: LivingHabits, b: LivingHabits): DimensionBreakdown {
  const diff = Math.abs(a.cleanliness - b.cleanliness);
  const score = Math.max(10, 100 - diff * 22);
  const summary =
    diff <= 1
      ? `Aligned tidiness (${a.cleanliness}/5 and ${b.cleanliness}/5)`
      : `Tidiness gap (${a.cleanliness}/5 vs ${b.cleanliness}/5)`;

  return { key: 'cleanliness', score, status: scoreToStatus(score), summary };
}

function scoreSpectrum<T extends string>(valA: T, valB: T, midpoint: T): number {
  if (valA === valB) {
    return 100;
  }
  if (valA === midpoint || valB === midpoint) {
    return 60;
  }
  return 15;
}

export function scoreNoise(a: LivingHabits, b: LivingHabits): DimensionBreakdown {
  const noiseScore = scoreSpectrum<NoiseLevel>(a.noiseLevel, b.noiseLevel, 'moderate');
  const guestsScore = scoreSpectrum<GuestsPolicy>(a.guestsPolicy, b.guestsPolicy, 'weekends');
  const score = Math.round(noiseScore * 0.65 + guestsScore * 0.35);
  const summary =
    score >= 75
      ? `Compatible noise & guest pace (${a.noiseLevel})`
      : `Different noise/guest expectations (${a.noiseLevel} vs ${b.noiseLevel})`;

  return { key: 'noise', score, status: scoreToStatus(score), summary };
}

export function scoreResidence(a: LivingHabits, b: LivingHabits): DimensionBreakdown {
  const topA = a.preferredResidences[0];
  const topB = b.preferredResidences[0];

  if (topA && topA === topB && topA !== 'no-preference') {
    return {
      key: 'residence',
      score: 100,
      status: 'aligned',
      summary: `Same top dorm: ${getResidenceLabel(topA)}`,
    };
  }

  const hasFlexible =
    a.preferredResidences.includes('no-preference') ||
    b.preferredResidences.includes('no-preference');
  const sharedSpecific = a.preferredResidences.find(
    (id) => id !== 'no-preference' && b.preferredResidences.includes(id),
  );

  if (sharedSpecific) {
    return {
      key: 'residence',
      score: 80,
      status: 'aligned',
      summary: `Shared dorm option: ${getResidenceLabel(sharedSpecific)}`,
    };
  }

  if (hasFlexible) {
    return {
      key: 'residence',
      score: 80,
      status: 'aligned',
      summary: 'Flexible campus housing preference',
    };
  }

  return {
    key: 'residence',
    score: 35,
    status: 'friction',
    summary: `Different preferred halls (${topA ? getResidenceLabel(topA) : 'Undecided'})`,
  };
}
