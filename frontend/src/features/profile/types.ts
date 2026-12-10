import type { ResidenceId } from '@/domain/residence';
import type {
  AcademicYear,
  CleanlinessLevel,
  CompatibilityWeights,
  GuestsPolicy,
  NoiseLevel,
  SleepSchedule,
} from '@/domain/student';

export interface ProfileDraft {
  fullName: string;
  academicYear: AcademicYear;
  major: string;
  bio: string;
  avatarUrl: string;
  sleepSchedule: SleepSchedule;
  lightAndAlarmSensitive: boolean;
  cleanliness: CleanlinessLevel;
  noiseLevel: NoiseLevel;
  guestsPolicy: GuestsPolicy;
  preferredResidences: ResidenceId[];
  weights: CompatibilityWeights;
}

export interface ProfileValidationErrors {
  fullName?: string;
  major?: string;
  bio?: string;
  preferredResidences?: string;
  weights?: string;
}
