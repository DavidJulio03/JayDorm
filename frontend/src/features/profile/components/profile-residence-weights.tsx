import { useId } from 'react';
import { normalizeWeights } from '@/domain/compatibility';
import { ETOWN_RESIDENCES, type ResidenceId } from '@/domain/residence';
import { Badge, Button } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import type { ProfileDraft, ProfileValidationErrors } from '../types';
import { toggleProfileResidence, WEIGHT_FIELDS, WEIGHT_PRESETS } from '../utils/profile-validation';

export interface ProfileResidenceWeightsProps {
  draft: ProfileDraft;
  errors: ProfileValidationErrors;
  onChange: (updater: (prev: ProfileDraft) => ProfileDraft) => void;
}

export function ProfileResidenceWeights({ draft, errors, onChange }: ProfileResidenceWeightsProps) {
  const sliderBaseId = useId();
  const specificSelections = draft.preferredResidences.filter((id) => id !== 'no-preference');
  const normalizedWeights = normalizeWeights(draft.weights);

  function handleToggleResidence(id: ResidenceId) {
    onChange((prev) => ({
      ...prev,
      preferredResidences: toggleProfileResidence(prev.preferredResidences, id),
    }));
  }

  return (
    <div className="space-y-6 border-t border-white/10 pt-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-etown-navy text-base font-bold">
              Preferred Etown Residences
            </h2>
            <p className="text-ink-muted text-xs">
              Select up to 3 campus halls in priority order, or choose Open / No Preference.
            </p>
          </div>
          <span className="text-etown-navy text-xs font-semibold">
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
                onClick={() => handleToggleResidence(residence.id)}
                className={cn(
                  'focus-visible:outline-etown-blue flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50',
                  isSelected
                    ? 'border-jay-sky/50 bg-etown-blue/20'
                    : 'border-white/12 bg-white/[0.04] hover:bg-white/[0.08]',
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

      <div className="space-y-3 border-t border-white/10 pt-5">
        <div>
          <h2 className="font-display text-etown-navy text-base font-bold">
            Compatibility Weights
          </h2>
          <p className="text-ink-muted text-xs">
            Adjust how strongly each living dimension influences your Discover % Match ranking.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {WEIGHT_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onChange((prev) => ({ ...prev, weights: { ...preset.weights } }))}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        {errors.weights ? (
          <p role="alert" className="text-etown-red text-xs font-medium">
            {errors.weights}
          </p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          {WEIGHT_FIELDS.map((field) => {
            const sliderId = `${sliderBaseId}-${field.key}`;
            const normalizedPercent = Math.round(normalizedWeights[field.key] * 100);

            return (
              <div
                key={field.key}
                className="border-etown-gray/60 bg-canvas space-y-1.5 rounded-xl border p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={sliderId} className="text-etown-navy text-xs font-semibold">
                    {field.label}
                  </label>
                  <span className="font-display text-jay-sky text-xs font-bold">
                    {normalizedPercent}%
                  </span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={draft.weights[field.key]}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    onChange((prev) => ({
                      ...prev,
                      weights: { ...prev.weights, [field.key]: nextValue },
                    }));
                  }}
                  className="accent-etown-blue w-full"
                />
                <p className="text-ink-muted text-[11px]">{field.hint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
