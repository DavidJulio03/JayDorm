import { z } from 'zod';
import { residenceIdSchema } from '@/domain/residence';
import type {
  CompatibilityWeights,
  EtownEmail,
  PublicStudentProfile,
  StudentProfile,
} from './types';

const ETOWN_EMAIL_REGEX = /^[a-z0-9._%+-]+@etown\.edu$/;

export const DEFAULT_COMPATIBILITY_WEIGHTS: CompatibilityWeights = {
  sleep: 0.35,
  cleanliness: 0.25,
  noise: 0.2,
  residence: 0.2,
};

export function normalizeEtownEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export const etownEmailSchema = z
  .string()
  .transform(normalizeEtownEmail)
  .refine((value): value is EtownEmail => ETOWN_EMAIL_REGEX.test(value), {
    message: 'Please enter a valid Elizabethtown College (@etown.edu) email address.',
  });

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit verification code sent to your @etown.edu inbox.');

export const academicYearSchema = z.enum(['freshman', 'sophomore', 'junior', 'senior', 'grad']);
export const sleepScheduleSchema = z.enum(['early-bird', 'balanced', 'night-owl']);
export const noiseLevelSchema = z.enum(['quiet', 'moderate', 'social']);
export const guestsPolicySchema = z.enum(['rarely', 'weekends', 'anytime']);

export const cleanlinessLevelSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const livingHabitsSchema = z.object({
  sleepSchedule: sleepScheduleSchema,
  lightAndAlarmSensitive: z.boolean(),
  cleanliness: cleanlinessLevelSchema,
  noiseLevel: noiseLevelSchema,
  guestsPolicy: guestsPolicySchema,
  preferredResidences: z.array(residenceIdSchema).min(1).max(3),
});

export const compatibilityWeightsSchema = z.object({
  sleep: z.number().min(0),
  cleanliness: z.number().min(0),
  noise: z.number().min(0),
  residence: z.number().min(0),
});

export const studentProfileSchema = z.object({
  id: z.string().min(1),
  email: etownEmailSchema,
  emailVerified: z.boolean(),
  fullName: z.string().trim().min(2).max(80),
  academicYear: academicYearSchema,
  major: z.string().trim().min(2).max(80),
  bio: z.string().trim().min(10).max(400),
  avatarUrl: z.string().min(1).optional(),
  habits: livingHabitsSchema,
  weights: compatibilityWeightsSchema,
  isPaused: z.boolean(),
  onboardingCompleted: z.boolean(),
});

export function toPublicStudentProfile(profile: StudentProfile): PublicStudentProfile {
  return {
    id: profile.id,
    emailVerified: profile.emailVerified,
    fullName: profile.fullName,
    academicYear: profile.academicYear,
    major: profile.major,
    bio: profile.bio,
    ...(profile.avatarUrl ? { avatarUrl: profile.avatarUrl } : {}),
    habits: profile.habits,
    isPaused: profile.isPaused,
    onboardingCompleted: profile.onboardingCompleted,
  };
}
