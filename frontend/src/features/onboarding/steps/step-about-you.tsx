import { useId } from 'react';
import type { AcademicYear } from '@/domain/student';
import { Avatar, Input, Select, type SelectOption } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import type { OnboardingDraft, StepValidationErrors } from '../types';

const ACADEMIC_YEAR_OPTIONS: readonly SelectOption[] = [
  { value: 'freshman', label: 'Freshman' },
  { value: 'sophomore', label: 'Sophomore' },
  { value: 'junior', label: 'Junior' },
  { value: 'senior', label: 'Senior' },
  { value: 'grad', label: 'Graduate Student' },
];

export interface StepAboutYouProps {
  draft: OnboardingDraft;
  errors: StepValidationErrors;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepAboutYou({ draft, errors, onChange }: StepAboutYouProps) {
  const bioId = useId();
  const bioHintId = `${bioId}-hint`;
  const bioErrorId = `${bioId}-error`;
  const bioDescribedBy = [bioHintId, errors.bio ? bioErrorId : undefined].filter(Boolean).join(' ');

  return (
    <div className="space-y-4">
      <div className="border-etown-gray/50 bg-canvas flex items-center gap-4 rounded-xl border p-3.5">
        <Avatar name={draft.fullName || 'Blue Jay'} src={draft.avatarUrl || undefined} size="md" />
        <div className="min-w-0">
          <p className="text-etown-navy truncate text-sm font-semibold">
            {draft.fullName.trim() || 'Your Profile Preview'}
          </p>
          <p className="text-ink-muted truncate text-xs">
            {draft.major.trim()
              ? `${draft.academicYear} · ${draft.major.trim()}`
              : 'Verified Elizabethtown College student'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          name="fullName"
          placeholder="Jordan Jay"
          value={draft.fullName}
          error={errors.fullName}
          onChange={(event) => onChange((prev) => ({ ...prev, fullName: event.target.value }))}
        />

        <Select
          label="Academic Year"
          name="academicYear"
          options={ACADEMIC_YEAR_OPTIONS}
          value={draft.academicYear}
          onChange={(event) =>
            onChange((prev) => ({
              ...prev,
              academicYear: event.target.value as AcademicYear,
            }))
          }
        />
      </div>

      <Input
        label="Major"
        name="major"
        placeholder="Computer Science, Biology, Engineering..."
        value={draft.major}
        error={errors.major}
        onChange={(event) => onChange((prev) => ({ ...prev, major: event.target.value }))}
      />

      <div className="space-y-1.5">
        <label htmlFor={bioId} className="text-etown-navy block text-sm font-semibold">
          Short Bio
        </label>
        <textarea
          id={bioId}
          name="bio"
          rows={3}
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={bioDescribedBy}
          placeholder="Tell potential roommates about your routine, classes, and campus interests."
          value={draft.bio}
          onChange={(event) => onChange((prev) => ({ ...prev, bio: event.target.value }))}
          className={cn(
            'bg-surface text-ink placeholder:text-ink-muted/70 focus-visible:outline-etown-blue w-full rounded-xl border px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1',
            errors.bio ? 'border-etown-red' : 'border-etown-gray',
          )}
        />
        <p id={bioHintId} className="text-ink-muted text-xs">
          Minimum 10 characters. Keep it friendly and focused on living habits.
        </p>
        {errors.bio ? (
          <p id={bioErrorId} role="alert" className="text-etown-red text-xs font-medium">
            {errors.bio}
          </p>
        ) : null}
      </div>

      <Input
        label="Avatar URL (optional)"
        name="avatarUrl"
        type="url"
        placeholder="https://..."
        hint="Leave blank to use your Blue Jay initials automatically."
        value={draft.avatarUrl}
        onChange={(event) => onChange((prev) => ({ ...prev, avatarUrl: event.target.value }))}
      />
    </div>
  );
}
