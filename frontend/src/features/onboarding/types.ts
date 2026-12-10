import type { ResidenceId } from '@/domain/residence';
import type {
  AcademicYear,
  CleanlinessLevel,
  CompatibilityWeights,
  GuestsPolicy,
  NoiseLevel,
  SleepSchedule,
} from '@/domain/student';

export type OnboardingStepIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface OnboardingStepMeta {
  index: OnboardingStepIndex;
  title: string;
  subtitle: string;
}

export interface OnboardingDraft {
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

export interface StepValidationErrors {
  fullName?: string;
  major?: string;
  bio?: string;
  preferredResidences?: string;
  weights?: string;
}
