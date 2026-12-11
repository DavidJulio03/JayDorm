import { ETOWN_RESIDENCES, type ResidenceId } from '@/domain/residence';
import { Badge } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import type { OnboardingDraft, StepValidationErrors } from '../types';
import { toggleResidenceSelection } from '../utils/onboarding-validation';

export interface StepResidenceProps {
  draft: OnboardingDraft;
  errors: StepValidationErrors;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepResidence({ draft, errors, onChange }: StepResidenceProps) {
  const specificSelections = draft.preferredResidences.filter((id) => id !== 'no-preference');

  function handleToggle(id: ResidenceId) {
    onChange((prev) => ({
      ...prev,
      preferredResidences: toggleResidenceSelection(prev.preferredResidences, id),
    }));
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-ink-muted">
          Choose up to 3 specific Etown halls in priority order, or pick Open / No Preference.
        </span>
        <span className="text-etown-navy font-semibold">
          {draft.preferredResidences.includes('no-preference')
            ? 'Flexible placement'
            : `${specificSelections.length} / 3 selected`}
        </span>
      </div>

      {errors.preferredResidences ? (
        <p role="alert" className="text-etown-red text-xs font-medium">
          {errors.preferredResidences}
        </p>
      ) : null}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {ETOWN_RESIDENCES.map((residence) => {
          const priorityIndex = draft.preferredResidences.indexOf(residence.id);
          const isSelected = priorityIndex >= 0;
          const isDisabled =
            residence.id !== 'no-preference' && !isSelected && specificSelections.length >= 3;

          return (
            <button
              key={residence.id}
              type="button"
              aria-pressed={isSelected}
              disabled={isDisabled}
              onClick={() => handleToggle(residence.id)}
              className={cn(
                'focus-visible:outline-jay-sky flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50',
                isSelected
                  ? 'border-jay-sky/55 bg-etown-blue/20 shadow-[0_0_20px_rgba(29,94,214,0.18)]'
                  : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-etown-navy text-sm font-semibold">{residence.name}</span>
                {isSelected ? (
                  <Badge variant="residence">
                    {residence.id === 'no-preference' ? 'Flexible' : `#${priorityIndex + 1}`}
                  </Badge>
                ) : null}
              </span>
              <span className="text-ink-muted text-xs leading-relaxed">
                {residence.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
