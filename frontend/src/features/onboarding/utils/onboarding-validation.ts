import { normalizeWeights } from '@/domain/compatibility';
import { normalizePreferredResidences, type ResidenceId } from '@/domain/residence';
import type { StudentProfile } from '@/domain/student';
import type { StudentProfilePatch } from '@/lib/repositories';
import type {
  OnboardingDraft,
  OnboardingStepIndex,
  OnboardingStepMeta,
  StepValidationErrors,
} from '../types';

export const ONBOARDING_STEPS: readonly OnboardingStepMeta[] = [
  {
    index: 0,
    title: 'About You',
    subtitle: 'Share who you are so fellow Blue Jays know your academic background.',
  },
  {
    index: 1,
    title: 'Sleep Schedule',
    subtitle: 'Aligned sleep hours prevent the most common freshman and upperclassmen friction.',
  },
  {
    index: 2,
    title: 'Cleanliness',
    subtitle: 'Set clear expectations for shared desks, laundry, and common spaces.',
  },
  {
    index: 3,
    title: 'Noise & Guests',
    subtitle: 'Balance study quiet hours with welcoming friends to your room.',
  },
  {
    index: 4,
    title: 'Preferred Etown Residence',
    subtitle: 'Pick up to 3 campus halls or apartments in priority order.',
  },
  {
    index: 5,
    title: 'What Matters Most',
    subtitle: 'Adjust how JayDorm weighs each dimension when ranking Discover profiles.',
  },
];

export const INITIAL_ONBOARDING_DRAFT: OnboardingDraft = {
  fullName: '',
  academicYear: 'freshman',
  major: '',
  bio: '',
  avatarUrl: '',
  sleepSchedule: 'balanced',
  lightAndAlarmSensitive: false,
  cleanliness: 3,
  noiseLevel: 'moderate',
  guestsPolicy: 'weekends',
  preferredResidences: [],
  weights: {
    sleep: 35,
    cleanliness: 25,
    noise: 20,
    residence: 20,
  },
};

export function createDraftFromStudent(student: StudentProfile): OnboardingDraft {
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
    preferredResidences: student.onboardingCompleted ? student.habits.preferredResidences : [],
    weights: {
      sleep: Math.round(student.weights.sleep * 100),
      cleanliness: Math.round(student.weights.cleanliness * 100),
      noise: Math.round(student.weights.noise * 100),
      residence: Math.round(student.weights.residence * 100),
    },
  };
}

export function toggleResidenceSelection(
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

export function validateOnboardingStep(
  step: OnboardingStepIndex,
  draft: OnboardingDraft,
): StepValidationErrors {
  if (step === 0) {
    const errors: StepValidationErrors = {};
    if (draft.fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (draft.major.trim().length < 2) {
      errors.major = 'Enter your major or intended field of study.';
    }
    if (draft.bio.trim().length < 10) {
      errors.bio = 'Write a short bio of at least 10 characters.';
    }
    return errors;
  }

  if (step === 4 && draft.preferredResidences.length === 0) {
    return {
      preferredResidences: 'Select at least one Elizabethtown residence option (or No Preference).',
    };
  }

  if (step === 5) {
    const weightSum =
      draft.weights.sleep +
      draft.weights.cleanliness +
      draft.weights.noise +
      draft.weights.residence;
    if (weightSum <= 0) {
      return {
        weights: 'Assign positive weight to at least one compatibility factor.',
      };
    }
  }

  return {};
}

export function hasValidationErrors(errors: StepValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function draftToProfilePatch(draft: OnboardingDraft): StudentProfilePatch {
  const cleanedAvatar = draft.avatarUrl.trim();

  return {
    fullName: draft.fullName.trim(),
    academicYear: draft.academicYear,
    major: draft.major.trim(),
    bio: draft.bio.trim(),
    ...(cleanedAvatar ? { avatarUrl: cleanedAvatar } : {}),
    habits: {
      sleepSchedule: draft.sleepSchedule,
      lightAndAlarmSensitive: draft.lightAndAlarmSensitive,
      cleanliness: draft.cleanliness,
      noiseLevel: draft.noiseLevel,
      guestsPolicy: draft.guestsPolicy,
      preferredResidences: normalizePreferredResidences(draft.preferredResidences),
    },
    weights: normalizeWeights(draft.weights),
    onboardingCompleted: true,
  };
}
