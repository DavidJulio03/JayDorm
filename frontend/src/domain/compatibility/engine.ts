import {
  DEFAULT_COMPATIBILITY_WEIGHTS,
  toPublicStudentProfile,
  type CompatibilityWeights,
  type StudentProfile,
} from '@/domain/student';
import { scoreCleanliness, scoreNoise, scoreResidence, scoreSleep } from './scorers';
import type { CompatibilityResult, DiscoverCandidate } from './types';

export function normalizeWeights(weights: CompatibilityWeights): CompatibilityWeights {
  const sleep = Math.max(0, weights.sleep);
  const cleanliness = Math.max(0, weights.cleanliness);
  const noise = Math.max(0, weights.noise);
  const residence = Math.max(0, weights.residence);
  const total = sleep + cleanliness + noise + residence;

  if (total <= 0) {
    return { ...DEFAULT_COMPATIBILITY_WEIGHTS };
  }

  return {
    sleep: sleep / total,
    cleanliness: cleanliness / total,
    noise: noise / total,
    residence: residence / total,
  };
}

export function calculateCompatibility(
  currentStudent: Pick<StudentProfile, 'habits' | 'weights'>,
  candidate: Pick<StudentProfile, 'habits'>,
): CompatibilityResult {
  const normalized = normalizeWeights(currentStudent.weights);
  const sleep = scoreSleep(currentStudent.habits, candidate.habits);
  const cleanliness = scoreCleanliness(currentStudent.habits, candidate.habits);
  const noise = scoreNoise(currentStudent.habits, candidate.habits);
  const residence = scoreResidence(currentStudent.habits, candidate.habits);

  const dimensions = [sleep, cleanliness, noise, residence];
  const weightedSum =
    sleep.score * normalized.sleep +
    cleanliness.score * normalized.cleanliness +
    noise.score * normalized.noise +
    residence.score * normalized.residence;

  const highlights = dimensions
    .filter((dimension) => dimension.status === 'aligned')
    .map((dimension) => dimension.summary);

  return {
    totalScore: Math.round(weightedSum),
    dimensions,
    highlights,
  };
}

function compareCandidates(
  currentTopDorm: string | undefined,
  a: DiscoverCandidate,
  b: DiscoverCandidate,
): number {
  if (b.compatibility.totalScore !== a.compatibility.totalScore) {
    return b.compatibility.totalScore - a.compatibility.totalScore;
  }

  const aMatchesTop = Boolean(
    currentTopDorm &&
    currentTopDorm !== 'no-preference' &&
    a.profile.habits.preferredResidences[0] === currentTopDorm,
  );
  const bMatchesTop = Boolean(
    currentTopDorm &&
    currentTopDorm !== 'no-preference' &&
    b.profile.habits.preferredResidences[0] === currentTopDorm,
  );

  if (aMatchesTop !== bMatchesTop) {
    return bMatchesTop ? 1 : -1;
  }

  return a.profile.fullName.localeCompare(b.profile.fullName);
}

export function rankDiscoverCandidates(
  currentStudent: StudentProfile,
  peers: readonly StudentProfile[],
): DiscoverCandidate[] {
  const currentTopDorm = currentStudent.habits.preferredResidences[0];

  return peers
    .filter((peer) => peer.id !== currentStudent.id && !peer.isPaused && peer.onboardingCompleted)
    .map((peer) => ({
      profile: toPublicStudentProfile(peer),
      compatibility: calculateCompatibility(currentStudent, peer),
    }))
    .sort((a, b) => compareCandidates(currentTopDorm, a, b));
}
