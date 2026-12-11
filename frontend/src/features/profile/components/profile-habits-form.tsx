import { useId, type FormEvent } from 'react';
import type { AcademicYear, GuestsPolicy, NoiseLevel, SleepSchedule } from '@/domain/student';
import { Button, Card, Input, Select } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import type { ProfileDraft, ProfileValidationErrors } from '../types';
import {
  ACADEMIC_YEAR_OPTIONS,
  CLEANLINESS_OPTIONS,
  GUESTS_POLICY_OPTIONS,
  NOISE_LEVEL_OPTIONS,
  parseCleanlinessLevel,
  SLEEP_SCHEDULE_OPTIONS,
} from '../utils/profile-validation';
import { ProfileResidenceWeights } from './profile-residence-weights';

export interface ProfileHabitsFormProps {
  studentEmail: string;
  draft: ProfileDraft;
  errors: ProfileValidationErrors;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  saveMessage: string | null;
  saveError: string | null;
  onChange: (updater: (prev: ProfileDraft) => ProfileDraft) => void;
  onReset: () => void;
  onSave: () => void;
}

export function ProfileHabitsForm({
  studentEmail,
  draft,
  errors,
  hasUnsavedChanges,
  isSaving,
  saveMessage,
  saveError,
  onChange,
  onReset,
  onSave,
}: ProfileHabitsFormProps) {
  const bioId = useId();
  const bioErrorId = `${bioId}-error`;
  const lightCheckboxId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave();
  }

  return (
    <Card className="border-etown-gray/80 bg-surface shadow-sm">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-etown-navy text-lg font-bold">
              Campus Identity & Bio
            </h2>
            <p className="text-ink-muted text-xs">
              Your @etown.edu verification stays locked while your bio and habits remain editable.
            </p>
          </div>

          <Input
            label="Verified @etown.edu email"
            type="email"
            value={studentEmail}
            readOnly
            hint="Locked to your verified Elizabethtown College institutional account."
            className="bg-canvas text-etown-navy cursor-not-allowed font-medium"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              value={draft.fullName}
              error={errors.fullName}
              onChange={(event) => {
                const fullName = event.target.value;
                onChange((prev) => ({ ...prev, fullName }));
              }}
            />

            <Select
              label="Academic year"
              value={draft.academicYear}
              options={ACADEMIC_YEAR_OPTIONS}
              onChange={(event) => {
                const academicYear = event.target.value as AcademicYear;
                onChange((prev) => ({ ...prev, academicYear }));
              }}
            />
          </div>

          <Input
            label="Major"
            value={draft.major}
            error={errors.major}
            onChange={(event) => {
              const major = event.target.value;
              onChange((prev) => ({ ...prev, major }));
            }}
          />

          <div className="space-y-1.5">
            <label htmlFor={bioId} className="text-etown-navy block text-sm font-semibold">
              Short bio
            </label>
            <textarea
              id={bioId}
              rows={3}
              value={draft.bio}
              aria-invalid={errors.bio ? true : undefined}
              aria-describedby={errors.bio ? bioErrorId : undefined}
              onChange={(event) => {
                const bio = event.target.value;
                onChange((prev) => ({ ...prev, bio }));
              }}
              className={cn(
                'text-etown-navy placeholder:text-ink-muted focus-visible:outline-jay-sky w-full rounded-xl border bg-white/[0.05] px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1',
                errors.bio ? 'border-etown-red' : 'border-white/14',
              )}
            />
            {errors.bio ? (
              <p id={bioErrorId} role="alert" className="text-etown-red text-xs font-medium">
                {errors.bio}
              </p>
            ) : null}
          </div>

          <Input
            label="Avatar image URL (optional)"
            type="url"
            placeholder="https://..."
            value={draft.avatarUrl}
            hint="Leave blank to show your verified Blue Jay initials."
            onChange={(event) => {
              const avatarUrl = event.target.value;
              onChange((prev) => ({ ...prev, avatarUrl }));
            }}
          />
        </div>

        <div className="space-y-4 border-t border-white/10 pt-5">
          <div>
            <h2 className="font-display text-etown-navy text-base font-bold">Living Habits</h2>
            <p className="text-ink-muted text-xs">
              Saving these preferences updates every roommate % Match score in Discover.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Sleep schedule"
              value={draft.sleepSchedule}
              options={SLEEP_SCHEDULE_OPTIONS}
              onChange={(event) => {
                const sleepSchedule = event.target.value as SleepSchedule;
                onChange((prev) => ({ ...prev, sleepSchedule }));
              }}
            />

            <Select
              label="Cleanliness level"
              value={String(draft.cleanliness)}
              options={CLEANLINESS_OPTIONS}
              onChange={(event) => {
                const cleanliness = parseCleanlinessLevel(event.target.value);
                onChange((prev) => ({ ...prev, cleanliness }));
              }}
            />

            <Select
              label="Noise preference"
              value={draft.noiseLevel}
              options={NOISE_LEVEL_OPTIONS}
              onChange={(event) => {
                const noiseLevel = event.target.value as NoiseLevel;
                onChange((prev) => ({ ...prev, noiseLevel }));
              }}
            />

            <Select
              label="Guests policy"
              value={draft.guestsPolicy}
              options={GUESTS_POLICY_OPTIONS}
              onChange={(event) => {
                const guestsPolicy = event.target.value as GuestsPolicy;
                onChange((prev) => ({ ...prev, guestsPolicy }));
              }}
            />
          </div>

          <label
            htmlFor={lightCheckboxId}
            className="border-etown-gray/60 bg-canvas flex cursor-pointer items-center gap-3 rounded-xl border p-3.5"
          >
            <input
              id={lightCheckboxId}
              type="checkbox"
              checked={draft.lightAndAlarmSensitive}
              onChange={(event) => {
                const checked = event.target.checked;
                onChange((prev) => ({ ...prev, lightAndAlarmSensitive: checked }));
              }}
              className="accent-etown-blue h-4 w-4 rounded"
            />
            <span className="text-etown-navy text-sm font-medium">
              Sensitive to lights or alarms when sleeping
            </span>
          </label>
        </div>

        <ProfileResidenceWeights draft={draft} errors={errors} onChange={onChange} />

        {saveMessage ? (
          <p role="status" aria-live="polite" className="text-match-high text-sm font-semibold">
            {saveMessage}
          </p>
        ) : null}

        {saveError ? (
          <p role="alert" className="text-etown-red text-sm font-medium">
            {saveError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
          <Button
            type="button"
            variant="secondary"
            disabled={!hasUnsavedChanges || isSaving}
            onClick={onReset}
          >
            Discard changes
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSaving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Card>
  );
}
