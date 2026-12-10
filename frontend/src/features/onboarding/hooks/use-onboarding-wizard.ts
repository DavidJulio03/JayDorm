'use client';

import { useState } from 'react';
import type { StudentProfile } from '@/domain/student';
import { useSession } from '@/lib/session';
import type { OnboardingDraft, OnboardingStepIndex, StepValidationErrors } from '../types';
import {
  createDraftFromStudent,
  draftToProfilePatch,
  hasValidationErrors,
  INITIAL_ONBOARDING_DRAFT,
  ONBOARDING_STEPS,
  validateOnboardingStep,
} from '../utils/onboarding-validation';

const DRAFT_STORAGE_PREFIX = 'jaydorm.onboarding.draft.';

function readSavedDraft(student: StudentProfile | null): OnboardingDraft {
  const baseDraft = student ? createDraftFromStudent(student) : INITIAL_ONBOARDING_DRAFT;
  if (!student || typeof window === 'undefined') {
    return baseDraft;
  }

  try {
    const raw = window.localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${student.id}`);
    if (!raw) {
      return baseDraft;
    }
    const parsed = JSON.parse(raw) as Partial<OnboardingDraft>;
    return {
      ...baseDraft,
      ...parsed,
      weights: { ...baseDraft.weights, ...(parsed.weights ?? {}) },
    };
  } catch {
    return baseDraft;
  }
}

function saveDraftToStorage(studentId: string | undefined, draft: OnboardingDraft): void {
  if (!studentId || typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(`${DRAFT_STORAGE_PREFIX}${studentId}`, JSON.stringify(draft));
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

function clearSavedDraft(studentId: string | undefined): void {
  if (!studentId || typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${studentId}`);
  } catch {
    // Ignore storage removal errors.
  }
}

export interface UseOnboardingWizardOptions {
  onCompleted?: () => void;
}

export function useOnboardingWizard(options: UseOnboardingWizardOptions = {}) {
  const { student, updateStudent } = useSession();

  const [step, setStep] = useState<OnboardingStepIndex>(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [draft, setDraft] = useState<OnboardingDraft>(() => readSavedDraft(student));
  const [errors, setErrors] = useState<StepValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  const totalSteps = ONBOARDING_STEPS.length;
  const currentStepMeta = ONBOARDING_STEPS[step]!;

  function updateDraft(updater: (prev: OnboardingDraft) => OnboardingDraft) {
    setDraft((prev) => {
      const next = updater(prev);
      saveDraftToStorage(student?.id, next);
      return next;
    });
    setErrors({});
    setSubmitError(undefined);
  }

  function goNext(): boolean {
    const stepErrors = validateOnboardingStep(step, draft);
    if (hasValidationErrors(stepErrors)) {
      setErrors(stepErrors);
      return false;
    }

    if (step < totalSteps - 1) {
      setDirection('forward');
      setErrors({});
      setStep((prev) => (prev + 1) as OnboardingStepIndex);
    }
    return true;
  }

  function goBack() {
    if (step > 0) {
      setDirection('backward');
      setErrors({});
      setSubmitError(undefined);
      setStep((prev) => (prev - 1) as OnboardingStepIndex);
    }
  }

  async function finishWizard() {
    const stepErrors = validateOnboardingStep(step, draft);
    if (hasValidationErrors(stepErrors)) {
      setErrors(stepErrors);
      return;
    }

    setIsSaving(true);
    setSubmitError(undefined);
    try {
      await updateStudent(draftToProfilePatch(draft));
      clearSavedDraft(student?.id);
      options.onCompleted?.();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to save your onboarding preferences.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return {
    step,
    totalSteps,
    currentStepMeta,
    direction,
    draft,
    errors,
    submitError,
    isSaving,
    updateDraft,
    goNext,
    goBack,
    finishWizard,
  };
}
