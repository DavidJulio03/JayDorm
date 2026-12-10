import type { ResidenceId } from '@/domain/residence';

export type AcademicYear = 'freshman' | 'sophomore' | 'junior' | 'senior' | 'grad';
export type SleepSchedule = 'early-bird' | 'balanced' | 'night-owl';
export type NoiseLevel = 'quiet' | 'moderate' | 'social';
export type GuestsPolicy = 'rarely' | 'weekends' | 'anytime';
export type CleanlinessLevel = 1 | 2 | 3 | 4 | 5;
export type EtownEmail = `${string}@etown.edu`;

export interface LivingHabits {
  sleepSchedule: SleepSchedule;
  lightAndAlarmSensitive: boolean;
  cleanliness: CleanlinessLevel;
  noiseLevel: NoiseLevel;
  guestsPolicy: GuestsPolicy;
  preferredResidences: ResidenceId[];
}

export interface CompatibilityWeights {
  sleep: number;
  cleanliness: number;
  noise: number;
  residence: number;
}

export interface StudentProfile {
  id: string;
  email: EtownEmail;
  emailVerified: boolean;
  fullName: string;
  academicYear: AcademicYear;
  major: string;
  bio: string;
  avatarUrl?: string;
  habits: LivingHabits;
  weights: CompatibilityWeights;
  isPaused: boolean;
  onboardingCompleted: boolean;
}

export type PublicStudentProfile = Omit<StudentProfile, 'email' | 'weights'>;
