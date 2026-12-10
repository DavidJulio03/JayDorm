import type { PublicStudentProfile } from '@/domain/student';

export type DimensionKey = 'sleep' | 'cleanliness' | 'noise' | 'residence';
export type DimensionStatus = 'aligned' | 'neutral' | 'friction';

export interface DimensionBreakdown {
  key: DimensionKey;
  score: number;
  status: DimensionStatus;
  summary: string;
}

export interface CompatibilityResult {
  totalScore: number;
  dimensions: DimensionBreakdown[];
  highlights: string[];
}

export interface DiscoverCandidate {
  profile: PublicStudentProfile;
  compatibility: CompatibilityResult;
}
