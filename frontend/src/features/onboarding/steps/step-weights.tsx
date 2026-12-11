import { useId } from 'react';
import { normalizeWeights } from '@/domain/compatibility';
import type { CompatibilityWeights } from '@/domain/student';
import { Button, Slider } from '@/shared/ui';
import type { OnboardingDraft, StepValidationErrors } from '../types';

const WEIGHT_FIELDS: readonly {
  key: keyof CompatibilityWeights;
  label: string;
  hint: string;
}[] = [
  {
    key: 'sleep',
    label: 'Sleep schedule priority',
    hint: 'Early-bird vs. night-owl alignment and light/alarm sensitivity.',
  },
  {
    key: 'cleanliness',
    label: 'Cleanliness priority',
    hint: 'Matching daily room and common-area tidiness habits.',
  },
  {
    key: 'noise',
    label: 'Noise & guests priority',
    hint: 'Study quiet hours and weekend visitor comfort.',
  },
  {
    key: 'residence',
    label: 'Preferred Etown residence priority',
    hint: 'Sharing priority choices across Brinser, Founders, Myer, Quads, etc.',
  },
];

const PRESETS: readonly { label: string; weights: CompatibilityWeights }[] = [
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

function isMatchingPreset(current: CompatibilityWeights, target: CompatibilityWeights): boolean {
  return (
    current.sleep === target.sleep &&
    current.cleanliness === target.cleanliness &&
    current.noise === target.noise &&
    current.residence === target.residence
  );
}

export interface StepWeightsProps {
  draft: OnboardingDraft;
  errors: StepValidationErrors;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepWeights({ draft, errors, onChange }: StepWeightsProps) {
  const baseId = useId();
  const normalized = normalizeWeights(draft.weights);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            variant={isMatchingPreset(draft.weights, preset.weights) ? 'primary' : 'secondary'}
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

      <div className="space-y-3">
        {WEIGHT_FIELDS.map((field) => {
          const normalizedPercent = Math.round(normalized[field.key] * 100);

          return (
            <Slider
              key={field.key}
              id={`${baseId}-${field.key}`}
              label={field.label}
              min={0}
              max={100}
              step={5}
              value={draft.weights[field.key]}
              valueDisplay={`${normalizedPercent}%`}
              hint={field.hint}
              onValueChange={(nextValue) =>
                onChange((prev) => ({
                  ...prev,
                  weights: { ...prev.weights, [field.key]: nextValue },
                }))
              }
            />
          );
        })}
      </div>
    </div>
  );
}
