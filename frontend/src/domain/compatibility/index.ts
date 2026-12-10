export { calculateCompatibility, normalizeWeights, rankDiscoverCandidates } from './engine';
export { scoreCleanliness, scoreNoise, scoreResidence, scoreSleep, scoreToStatus } from './scorers';
export type {
  CompatibilityResult,
  DimensionBreakdown,
  DimensionKey,
  DimensionStatus,
  DiscoverCandidate,
} from './types';
