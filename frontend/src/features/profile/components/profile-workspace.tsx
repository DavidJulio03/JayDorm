'use client';

import { Card, Skeleton } from '@/shared/ui';
import { useProfileEditor } from '../hooks/use-profile-editor';
import { ProfileHabitsForm } from './profile-habits-form';
import { ProfileHeader } from './profile-header';
import { ProfilePauseCard } from './profile-pause-card';
import { ProfilePreviewCard } from './profile-preview-card';

function ProfileLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile preferences" className="space-y-5">
      <Card className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
        <Skeleton className="h-9 w-24 rounded-xl" />
      </Card>
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </Card>
        <Card className="space-y-4 lg:col-span-5">
          <Skeleton className="h-48 w-full" />
        </Card>
      </div>
    </div>
  );
}

export function ProfileWorkspace() {
  const {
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
  } = useProfileEditor();

  if (!student || !draft) {
    return (
      <section aria-label="Profile workspace" className="space-y-5">
        <ProfileLoadingSkeleton />
      </section>
    );
  }

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      <ProfileHeader
        student={student}
        isLoggingOut={isLoggingOut}
        logoutError={logoutError}
        onLogout={() => void handleLogout()}
      />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProfileHabitsForm
            studentEmail={student.email}
            draft={draft}
            errors={errors}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={isSaving}
            saveMessage={saveMessage}
            saveError={saveError}
            onChange={updateDraft}
            onReset={resetDraft}
            onSave={() => void handleSave()}
          />
        </div>

        <div className="space-y-5 lg:sticky lg:top-6 lg:col-span-5">
          <ProfilePreviewCard
            draft={draft}
            emailVerified={student.emailVerified}
            isPaused={student.isPaused}
          />
          <ProfilePauseCard
            isPaused={student.isPaused}
            isUpdating={isUpdatingPause}
            pauseMessage={pauseMessage}
            pauseError={pauseError}
            onToggle={() => void handleTogglePause()}
          />
        </div>
      </div>
    </section>
  );
}
