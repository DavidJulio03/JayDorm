'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session';
import type { ProfileDraft, ProfileValidationErrors } from '../types';
import {
  areProfileDraftsEqual,
  createProfileDraft,
  draftToProfileUpdatePatch,
  hasProfileValidationErrors,
  validateProfileDraft,
} from '../utils/profile-validation';

interface EditedDraftState {
  sourceId: string;
  draft: ProfileDraft;
}

export function useProfileEditor() {
  const router = useRouter();
  const { student, updateStudent, logout } = useSession();

  const [editedState, setEditedState] = useState<EditedDraftState | null>(null);
  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isUpdatingPause, setIsUpdatingPause] = useState(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [pauseError, setPauseError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const baselineDraft = useMemo(() => (student ? createProfileDraft(student) : null), [student]);

  const draft = useMemo(() => {
    if (!student || !baselineDraft) {
      return null;
    }
    if (editedState && editedState.sourceId === student.id) {
      return editedState.draft;
    }
    return baselineDraft;
  }, [student, baselineDraft, editedState]);

  const hasUnsavedChanges = useMemo(() => {
    if (!draft || !baselineDraft) {
      return false;
    }
    return !areProfileDraftsEqual(draft, baselineDraft);
  }, [draft, baselineDraft]);

  const updateDraft = useCallback(
    (updater: (prev: ProfileDraft) => ProfileDraft) => {
      if (!student || !baselineDraft) {
        return;
      }
      setSaveMessage(null);
      setSaveError(null);
      setErrors({});
      setEditedState((prev) => {
        const current = prev && prev.sourceId === student.id ? prev.draft : baselineDraft;
        return {
          sourceId: student.id,
          draft: updater(current),
        };
      });
    },
    [student, baselineDraft],
  );

  const resetDraft = useCallback(() => {
    setEditedState(null);
    setErrors({});
    setSaveError(null);
    setSaveMessage(null);
  }, []);

  const handleSave = useCallback(async () => {
    if (!draft || isSaving) {
      return;
    }

    const validationErrors = validateProfileDraft(draft);
    if (hasProfileValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setSaveMessage(null);
      setSaveError('Please fix the highlighted profile fields before saving.');
      return;
    }

    setIsSaving(true);
    setErrors({});
    setSaveMessage(null);
    setSaveError(null);

    try {
      await updateStudent(draftToProfileUpdatePatch(draft));
      setEditedState(null);
      setSaveMessage(
        'Profile and roommate preferences saved. Discover rankings have been updated.',
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to save profile changes right now.';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  }, [draft, isSaving, updateStudent]);

  const handleTogglePause = useCallback(async () => {
    if (!student || isUpdatingPause) {
      return;
    }

    const nextPaused = !student.isPaused;
    setIsUpdatingPause(true);
    setPauseMessage(null);
    setPauseError(null);

    try {
      await updateStudent({ isPaused: nextPaused });
      setPauseMessage(
        nextPaused
          ? 'Your profile is now paused and hidden from Discover. Existing mutual matches remain open.'
          : 'Your profile is active again in Discover rankings.',
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not update your Discover visibility right now.';
      setPauseError(message);
    } finally {
      setIsUpdatingPause(false);
    }
  }, [student, isUpdatingPause, updateStudent]);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await logout();
      router.replace('/login');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to log out right now.';
      setLogoutError(message);
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout, router]);

  return {
    student,
    draft,
    errors,
    hasUnsavedChanges,
    isSaving,
    saveMessage,
    saveError,
    isUpdatingPause,
    pauseMessage,
    pauseError,
    isLoggingOut,
    logoutError,
    updateDraft,
    resetDraft,
    handleSave,
    handleTogglePause,
    handleLogout,
  };
}
