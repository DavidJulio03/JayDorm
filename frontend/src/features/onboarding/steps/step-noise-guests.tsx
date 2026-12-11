import type { GuestsPolicy, NoiseLevel } from '@/domain/student';
import { cn } from '@/shared/utils/cn';
import type { OnboardingDraft } from '../types';

const NOISE_OPTIONS: readonly { value: NoiseLevel; label: string; description: string }[] = [
  {
    value: 'quiet',
    label: 'Quiet',
    description: 'Headphones for videos/calls and calm study-first vibe.',
  },
  {
    value: 'moderate',
    label: 'Moderate',
    description: 'Low background music or conversation during daytime hours.',
  },
  {
    value: 'social',
    label: 'Social',
    description: 'Lively room atmosphere with friends hanging out often.',
  },
];

const GUESTS_OPTIONS: readonly { value: GuestsPolicy; label: string; description: string }[] = [
  {
    value: 'rarely',
    label: 'Rarely',
    description: 'Prefer solo recharge space; guests only with advance heads-up.',
  },
  {
    value: 'weekends',
    label: 'Weekends',
    description: 'Friends welcome Friday–Sunday with quick roommate notice.',
  },
  {
    value: 'anytime',
    label: 'Anytime',
    description: 'Open door policy during reasonable hours as long as we communicate.',
  },
];

export interface StepNoiseGuestsProps {
  draft: OnboardingDraft;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepNoiseGuests({ draft, onChange }: StepNoiseGuestsProps) {
  return (
    <div className="space-y-6">
      <fieldset className="space-y-2.5">
        <legend className="text-etown-navy text-sm font-semibold">
          Preferred room noise level
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {NOISE_OPTIONS.map((option) => {
            const selected = draft.noiseLevel === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 transition-all',
                  selected
                    ? 'border-jay-sky/55 bg-etown-blue/20 shadow-[0_0_20px_rgba(29,94,214,0.18)]'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]',
                )}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="noiseLevel"
                    value={option.value}
                    checked={selected}
                    onChange={() => onChange((prev) => ({ ...prev, noiseLevel: option.value }))}
                    className="accent-jay-sky h-4 w-4 shrink-0"
                  />
                  <span className="text-etown-navy text-sm font-semibold">{option.label}</span>
                </span>
                <span className="text-ink-muted text-xs leading-relaxed">{option.description}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-etown-navy text-sm font-semibold">
          How often are guests welcome?
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {GUESTS_OPTIONS.map((option) => {
            const selected = draft.guestsPolicy === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 transition-all',
                  selected
                    ? 'border-jay-sky/55 bg-etown-blue/20 shadow-[0_0_20px_rgba(29,94,214,0.18)]'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]',
                )}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="guestsPolicy"
                    value={option.value}
                    checked={selected}
                    onChange={() => onChange((prev) => ({ ...prev, guestsPolicy: option.value }))}
                    className="accent-jay-sky h-4 w-4 shrink-0"
                  />
                  <span className="text-etown-navy text-sm font-semibold">{option.label}</span>
                </span>
                <span className="text-ink-muted text-xs leading-relaxed">{option.description}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
