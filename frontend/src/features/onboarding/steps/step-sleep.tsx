import type { SleepSchedule } from '@/domain/student';
import { cn } from '@/shared/utils/cn';
import type { OnboardingDraft } from '../types';

const SLEEP_OPTIONS: readonly { value: SleepSchedule; title: string; description: string }[] = [
  {
    value: 'early-bird',
    title: 'Early Bird',
    description: 'Asleep before 11:00 PM on weeknights and up for morning classes.',
  },
  {
    value: 'balanced',
    title: 'Balanced',
    description: 'Usually turns in around 11:00 PM – 12:30 AM with steady mornings.',
  },
  {
    value: 'night-owl',
    title: 'Night Owl',
    description: 'Most productive after midnight; prefers quiet late-night hours.',
  },
];

export interface StepSleepProps {
  draft: OnboardingDraft;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepSleep({ draft, onChange }: StepSleepProps) {
  return (
    <div className="space-y-5">
      <fieldset className="space-y-2.5">
        <legend className="text-etown-navy text-sm font-semibold">
          Choose your typical sleep schedule
        </legend>

        <div className="space-y-2.5">
          {SLEEP_OPTIONS.map((option) => {
            const selected = draft.sleepSchedule === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors',
                  selected
                    ? 'border-etown-blue bg-etown-blue/8'
                    : 'border-etown-gray/70 bg-surface hover:bg-canvas',
                )}
              >
                <input
                  type="radio"
                  name="sleepSchedule"
                  value={option.value}
                  checked={selected}
                  onChange={() => onChange((prev) => ({ ...prev, sleepSchedule: option.value }))}
                  className="accent-etown-blue mt-1 h-4 w-4 shrink-0"
                />
                <span className="space-y-0.5">
                  <span className="text-etown-navy block text-sm font-semibold">
                    {option.title}
                  </span>
                  <span className="text-ink-muted block text-xs leading-relaxed">
                    {option.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="border-etown-gray/70 bg-canvas flex cursor-pointer items-start gap-3 rounded-xl border p-3.5">
        <input
          type="checkbox"
          checked={draft.lightAndAlarmSensitive}
          onChange={(event) =>
            onChange((prev) => ({
              ...prev,
              lightAndAlarmSensitive: event.target.checked,
            }))
          }
          className="accent-etown-blue mt-0.5 h-4 w-4 shrink-0"
        />
        <span className="space-y-0.5">
          <span className="text-etown-navy block text-sm font-semibold">
            Sensitive to lights or alarms after quiet hours
          </span>
          <span className="text-ink-muted block text-xs">
            Helps pair you with roommates who use desk lamps or headphones when schedules differ.
          </span>
        </span>
      </label>
    </div>
  );
}
