import { describe, expect, it } from 'vitest';
import {
  calculateCompatibility,
  normalizeWeights,
  rankDiscoverCandidates,
} from '@/domain/compatibility';
import { DEFAULT_COMPATIBILITY_WEIGHTS, type StudentProfile } from '@/domain/student';

function makeStudent(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    id: 'stu-base',
    email: 'alex.jay@etown.edu',
    emailVerified: true,
    fullName: 'Alex Jay',
    academicYear: 'junior',
    major: 'Engineering',
    bio: 'Looking for a respectful roommate on campus.',
    habits: {
      sleepSchedule: 'early-bird',
      lightAndAlarmSensitive: true,
      cleanliness: 4,
      noiseLevel: 'quiet',
      guestsPolicy: 'weekends',
      preferredResidences: ['myer', 'founders'],
    },
    weights: DEFAULT_COMPATIBILITY_WEIGHTS,
    isPaused: false,
    onboardingCompleted: true,
    ...overrides,
  };
}

describe('domain/compatibility: weights, dimensions, and ranking', () => {
  it('normalizes positive weights and falls back to defaults when total <= 0', () => {
    expect(normalizeWeights({ sleep: 2, cleanliness: 1, noise: 1, residence: 0 })).toEqual({
      sleep: 0.5,
      cleanliness: 0.25,
      noise: 0.25,
      residence: 0,
    });

    expect(normalizeWeights({ sleep: 0, cleanliness: 0, noise: 0, residence: 0 })).toEqual(
      DEFAULT_COMPATIBILITY_WEIGHTS,
    );

    expect(normalizeWeights({ sleep: -1, cleanliness: -2, noise: 0, residence: 0 })).toEqual(
      DEFAULT_COMPATIBILITY_WEIGHTS,
    );
  });

  it('scores identical profiles at 100% with aligned dimensions and highlights', () => {
    const a = makeStudent({ id: 'stu-a' });
    const b = makeStudent({ id: 'stu-b', fullName: 'Jordan Blue' });

    const result = calculateCompatibility(a, b);
    expect(result.totalScore).toBe(100);
    expect(result.dimensions).toHaveLength(4);
    expect(result.dimensions.every((dim) => dim.status === 'aligned')).toBe(true);
    expect(result.highlights.some((h) => /Myer Residence Hall/i.test(h))).toBe(true);
    expect(result.highlights.some((h) => /sleep/i.test(h))).toBe(true);
  });

  it('scores sleep friction, balanced compromise, and light sensitivity adjustment', () => {
    const early = makeStudent();
    const nightOpposite = makeStudent({
      habits: { ...early.habits, sleepSchedule: 'night-owl' },
    });
    const balancedSameSens = makeStudent({
      habits: { ...early.habits, sleepSchedule: 'balanced', lightAndAlarmSensitive: true },
    });
    const nightDiffSens = makeStudent({
      habits: { ...early.habits, sleepSchedule: 'night-owl', lightAndAlarmSensitive: false },
    });

    const frictionDim = calculateCompatibility(early, nightOpposite).dimensions.find(
      (d) => d.key === 'sleep',
    );
    expect(frictionDim?.score).toBeLessThanOrEqual(15);
    expect(frictionDim?.status).toBe('friction');

    const balancedNightDim = calculateCompatibility(
      balancedSameSens,
      nightDiffSens,
    ).dimensions.find((d) => d.key === 'sleep');
    expect(balancedNightDim?.score).toBe(50);
    expect(balancedNightDim?.status).toBe('neutral');

    const balancedAlignedSens = makeStudent({
      habits: { ...early.habits, sleepSchedule: 'night-owl', lightAndAlarmSensitive: true },
    });
    const neutralDim = calculateCompatibility(
      balancedSameSens,
      balancedAlignedSens,
    ).dimensions.find((d) => d.key === 'sleep');
    expect(neutralDim?.score).toBe(60);
    expect(neutralDim?.status).toBe('neutral');
  });

  it('calculates cleanliness and noise/guests dimensions transparently', () => {
    const clean5Quiet = makeStudent({
      habits: {
        ...makeStudent().habits,
        cleanliness: 5,
        noiseLevel: 'quiet',
        guestsPolicy: 'rarely',
      },
    });
    const messy1Social = makeStudent({
      habits: {
        ...makeStudent().habits,
        cleanliness: 1,
        noiseLevel: 'social',
        guestsPolicy: 'anytime',
      },
    });
    const tidy3 = makeStudent({
      habits: { ...makeStudent().habits, cleanliness: 3 },
    });
    const tidy4 = makeStudent({
      habits: { ...makeStudent().habits, cleanliness: 4 },
    });

    const extremeDiff = calculateCompatibility(clean5Quiet, messy1Social);
    const cleanExtreme = extremeDiff.dimensions.find((d) => d.key === 'cleanliness');
    const noiseExtreme = extremeDiff.dimensions.find((d) => d.key === 'noise');
    expect(cleanExtreme).toMatchObject({ score: 12, status: 'friction' });
    expect(noiseExtreme).toMatchObject({ score: 15, status: 'friction' });

    const cleanNeutral = calculateCompatibility(clean5Quiet, tidy3).dimensions.find(
      (d) => d.key === 'cleanliness',
    );
    expect(cleanNeutral).toMatchObject({ score: 56, status: 'neutral' });

    const cleanAligned = calculateCompatibility(clean5Quiet, tidy4).dimensions.find(
      (d) => d.key === 'cleanliness',
    );
    expect(cleanAligned).toMatchObject({ score: 78, status: 'aligned' });
  });

  it('scores residence alignment for primary, secondary/flexible, and mismatch', () => {
    const a = makeStudent();
    const secondaryOverlap = makeStudent({
      habits: { ...a.habits, preferredResidences: ['schlosser', 'myer'] },
    });
    const flexible = makeStudent({
      habits: { ...a.habits, preferredResidences: ['no-preference'] },
    });
    const mismatch = makeStudent({
      habits: { ...a.habits, preferredResidences: ['quads'] },
    });

    expect(
      calculateCompatibility(a, secondaryOverlap).dimensions.find((d) => d.key === 'residence'),
    ).toMatchObject({ score: 80, status: 'aligned' });

    expect(
      calculateCompatibility(a, flexible).dimensions.find((d) => d.key === 'residence'),
    ).toMatchObject({ score: 80, status: 'aligned' });

    expect(
      calculateCompatibility(a, mismatch).dimensions.find((d) => d.key === 'residence'),
    ).toMatchObject({ score: 35, status: 'friction' });
  });

  it('reflects personal priority weights in totalScore', () => {
    const sleepFocused = makeStudent({
      weights: { sleep: 0.85, cleanliness: 0.05, noise: 0.05, residence: 0.05 },
    });
    const residenceFocused = makeStudent({
      weights: { sleep: 0.05, cleanliness: 0.05, noise: 0.05, residence: 0.85 },
    });
    const peer = makeStudent({
      habits: {
        ...sleepFocused.habits,
        sleepSchedule: 'night-owl',
        preferredResidences: ['myer'],
      },
    });

    const sleepScore = calculateCompatibility(sleepFocused, peer).totalScore;
    const residenceScore = calculateCompatibility(residenceFocused, peer).totalScore;
    expect(residenceScore).toBeGreaterThan(sleepScore);
  });

  it('ranks active onboarded peers descending, strips private data, and breaks ties by top dorm then name', () => {
    const current = makeStudent({
      id: 'me',
      weights: { sleep: 0.3, cleanliness: 0.3, noise: 0.2, residence: 0.2 },
    });
    const highMatch = makeStudent({ id: 'stu-high', fullName: 'Zoe Miller' });
    const tieDiffDorm = makeStudent({
      id: 'stu-tie-diff',
      fullName: 'Aaron Dorm',
      habits: { ...current.habits, preferredResidences: ['quads'], cleanliness: 4 },
    });
    const tieSameTopDorm = makeStudent({
      id: 'stu-tie-myer',
      fullName: 'Blake Myer',
      habits: { ...current.habits, preferredResidences: ['myer'], cleanliness: 2 },
    });
    const paused = makeStudent({ id: 'stu-paused', isPaused: true });
    const incomplete = makeStudent({ id: 'stu-incomplete', onboardingCompleted: false });

    const ranked = rankDiscoverCandidates(current, [
      current,
      paused,
      incomplete,
      tieDiffDorm,
      tieSameTopDorm,
      highMatch,
    ]);

    expect(ranked).toHaveLength(3);
    expect(ranked[0]?.profile.id).toBe('stu-high');
    expect(ranked[0]?.compatibility.totalScore).toBe(100);
    expect('email' in (ranked[0]?.profile ?? {})).toBe(false);
    expect('weights' in (ranked[0]?.profile ?? {})).toBe(false);

    // Blake Myer and Aaron Dorm tie at 87%, so top-dorm match (Blake) ranks ahead of Aaron
    expect(ranked[1]?.compatibility.totalScore).toBe(87);
    expect(ranked[2]?.compatibility.totalScore).toBe(87);
    expect(ranked[1]?.profile.id).toBe('stu-tie-myer');
    expect(ranked[2]?.profile.id).toBe('stu-tie-diff');
  });
});
