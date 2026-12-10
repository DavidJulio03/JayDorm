import { z } from 'zod';
import { normalizeWeights } from '@/domain/compatibility';
import {
  getResidenceById,
  normalizePreferredResidences,
  residenceIdSchema,
  type ResidenceId,
} from '@/domain/residence';
import {
  academicYearSchema,
  cleanlinessLevelSchema,
  guestsPolicySchema,
  noiseLevelSchema,
  sleepScheduleSchema,
  type AcademicYear,
  type CleanlinessLevel,
  type CompatibilityWeights,
  type GuestsPolicy,
  type NoiseLevel,
  type SleepSchedule,
  type StudentProfile,
} from '@/domain/student';
import type { StudentProfilePatch } from '@/lib/repositories';
import type { ProfileDraft, ProfileValidationErrors } from '../types';

export const ACADEMIC_YEAR_OPTIONS: readonly { value: AcademicYear; label: string }[] = [
  { value: 'freshman', label: 'Freshman' },
  { value: 'sophomore', label: 'Sophomore' },
  { value: 'junior', label: 'Junior' },
  { value: 'senior', label: 'Senior' },
  { value: 'grad', label: 'Graduate Student' },
];

export const ACADEMIC_YEAR_LABELS: Record<AcademicYear, string> = {
  freshman: 'Freshman',
  sophomore: 'Sophomore',
  junior: 'Junior',
  senior: 'Senior',
  grad: 'Grad Student',
};

export const SLEEP_SCHEDULE_OPTIONS: readonly { value: SleepSchedule; label: string }[] = [
  { value: 'early-bird', label: 'Early Bird (up by 7:30 AM)' },
  { value: 'balanced', label: 'Balanced (11 PM - 8 AM)' },
  { value: 'night-owl', label: 'Night Owl (up past midnight)' },
];

export const SLEEP_LABELS: Record<SleepSchedule, string> = {
  'early-bird': 'Early Bird',
  balanced: 'Balanced',
  'night-owl': 'Night Owl',
};

export const CLEANLINESS_OPTIONS: readonly { value: string; label: string }[] = [
  { value: '1', label: '1 - Very relaxed / creative clutter' },
  { value: '2', label: '2 - Casual / dishes when I can' },
  { value: '3', label: '3 - Moderate / weekly tidy-ups' },
  { value: '4', label: '4 - Tidy / clear desks & floors' },
  { value: '5', label: '5 - Spotless / always put away' },
];

export const NOISE_LEVEL_OPTIONS: readonly { value: NoiseLevel; label: string }[] = [
  { value: 'quiet', label: 'Quiet (headphone study vibe)' },
  { value: 'moderate', label: 'Moderate (conversation & music OK)' },
  { value: 'social', label: 'Social (lively hall hangout)' },
];

export const NOISE_LABELS: Record<NoiseLevel, string> = {
  quiet: 'Quiet',
  moderate: 'Moderate',
  social: 'Social',
};

export const GUESTS_POLICY_OPTIONS: readonly { value: GuestsPolicy; label: string }[] = [
  { value: 'rarely', label: 'Rarely (quiet sanctuary)' },
  { value: 'weekends', label: 'Weekends / heads-up first' },
  { value: 'anytime', label: 'Anytime with quick notice' },
];

export const GUESTS_LABELS: Record<GuestsPolicy, string> = {
  rarely: 'Guests rarely',
  weekends: 'Weekend guests',
  anytime: 'Open guests',
};

export const WEIGHT_FIELDS: readonly {
  key: keyof CompatibilityWeights;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  {
    key: 'sleep',
    label: 'Sleep schedule priority',
    shortLabel: 'Sleep',
    hint: 'Early-bird vs. night-owl alignment and light/alarm sensitivity.',
  },
  {
    key: 'cleanliness',
    label: 'Cleanliness priority',
    shortLabel: 'Clean',
    hint: 'Matching daily room and common-area tidiness habits.',
  },
  {
    key: 'noise',
    label: 'Noise & guests priority',
    shortLabel: 'Noise',
    hint: 'Study quiet hours and weekend visitor comfort.',
  },
  {
    key: 'residence',
    label: 'Preferred Etown residence priority',
    shortLabel: 'Hall',
    hint: 'Sharing priority choices across Brinser, Founders, Myer, Quads, etc.',
  },
];

export const WEIGHT_PRESETS: readonly { label: string; weights: CompatibilityWeights }[] = [
  {
    label: 'Balanced Default',
    weights: { sleep: 35, cleanliness: 25, noise: 20, residence: 20 },
  },
  {
    label: 'Sleep & Quiet First',
    weights: { sleep: 45, cleanliness: 20, noise: 25, residence: 10 },
  },
  {
    label: 'Campus Hall First',
    weights: { sleep: 25, cleanliness: 20, noise: 15, residence: 40 },
  },
];

const profileDraftSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name (at least 2 characters).').max(80),
  academicYear: academicYearSchema,
  major: z.string().trim().min(2, 'Enter your major or intended field of study.').max(80),
  bio: z.string().trim().min(10, 'Write a short bio of at least 10 characters.').max(400),
  avatarUrl: z.string(),
  sleepSchedule: sleepScheduleSchema,
  lightAndAlarmSensitive: z.boolean(),
  cleanliness: cleanlinessLevelSchema,
  noiseLevel: noiseLevelSchema,
  guestsPolicy: guestsPolicySchema,
  preferredResidences: z
    .array(residenceIdSchema)
    .min(1, 'Select at least one Elizabethtown residence option (or Open / No Preference).')
    .max(3, 'Select up to 3 Elizabethtown residence options.'),
  weights: z
    .object({
      sleep: z.number().min(0),
      cleanliness: z.number().min(0),
      noise: z.number().min(0),
      residence: z.number().min(0),
    })
    .refine(
      (weights) => weights.sleep + weights.cleanliness + weights.noise + weights.residence > 0,
      {
        message: 'Assign positive weight to at least one compatibility factor.',
      },
    ),
});

const VALIDATION_KEYS = new Set<keyof ProfileValidationErrors>([
  'fullName',
  'major',
  'bio',
  'preferredResidences',
  'weights',
]);

export function createProfileDraft(student: StudentProfile): ProfileDraft {
  return {
    fullName: student.fullName,
    academicYear: student.academicYear,
    major: student.major,
    bio: student.bio,
    avatarUrl: student.avatarUrl ?? '',
    sleepSchedule: student.habits.sleepSchedule,
    lightAndAlarmSensitive: student.habits.lightAndAlarmSensitive,
    cleanliness: student.habits.cleanliness,
    noiseLevel: student.habits.noiseLevel,
    guestsPolicy: student.habits.guestsPolicy,
    preferredResidences: [...student.habits.preferredResidences],
    weights: {
      sleep: Math.round(student.weights.sleep * 100),
      cleanliness: Math.round(student.weights.cleanliness * 100),
      noise: Math.round(student.weights.noise * 100),
      residence: Math.round(student.weights.residence * 100),
    },
  };
}

function serializeProfileDraft(draft: ProfileDraft): string {
  return JSON.stringify({
    fullName: draft.fullName,
    academicYear: draft.academicYear,
    major: draft.major,
    bio: draft.bio,
    avatarUrl: draft.avatarUrl,
    sleepSchedule: draft.sleepSchedule,
    lightAndAlarmSensitive: draft.lightAndAlarmSensitive,
    cleanliness: draft.cleanliness,
    noiseLevel: draft.noiseLevel,
    guestsPolicy: draft.guestsPolicy,
    preferredResidences: draft.preferredResidences,
    weights: {
      sleep: draft.weights.sleep,
      cleanliness: draft.weights.cleanliness,
      noise: draft.weights.noise,
      residence: draft.weights.residence,
    },
  });
}

export function areProfileDraftsEqual(a: ProfileDraft, b: ProfileDraft): boolean {
  return serializeProfileDraft(a) === serializeProfileDraft(b);
}

export function toggleProfileResidence(
  current: readonly ResidenceId[],
  targetId: ResidenceId,
): ResidenceId[] {
  if (targetId === 'no-preference') {
    return current.includes('no-preference') ? [] : ['no-preference'];
  }

  const specific = current.filter((item) => item !== 'no-preference');
  if (specific.includes(targetId)) {
    return specific.filter((item) => item !== targetId);
  }
  if (specific.length >= 3) {
    return specific;
  }
  return [...specific, targetId];
}

export function validateProfileDraft(draft: ProfileDraft): ProfileValidationErrors {
  const parsed = profileDraftSchema.safeParse(draft);
  if (parsed.success) {
    return {};
  }

  const errors: ProfileValidationErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof ProfileValidationErrors | undefined;
    if (key && VALIDATION_KEYS.has(key) && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export function hasProfileValidationErrors(errors: ProfileValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function parseCleanlinessLevel(rawValue: string): CleanlinessLevel {
  const numeric = Number(rawValue);
  if (numeric >= 1 && numeric <= 5 && Number.isInteger(numeric)) {
    return numeric as CleanlinessLevel;
  }
  return 3;
}

export function draftToProfileUpdatePatch(draft: ProfileDraft): StudentProfilePatch {
  const cleanedAvatar = draft.avatarUrl.trim();

  return {
    fullName: draft.fullName.trim(),
    academicYear: draft.academicYear,
    major: draft.major.trim(),
    bio: draft.bio.trim(),
    avatarUrl: cleanedAvatar || undefined,
    habits: {
      sleepSchedule: draft.sleepSchedule,
      lightAndAlarmSensitive: draft.lightAndAlarmSensitive,
      cleanliness: draft.cleanliness,
      noiseLevel: draft.noiseLevel,
      guestsPolicy: draft.guestsPolicy,
      preferredResidences: normalizePreferredResidences(draft.preferredResidences),
    },
    weights: normalizeWeights(draft.weights),
  };
}

export function formatResidenceShortName(id: ResidenceId): string {
  return getResidenceById(id).shortName;
}
