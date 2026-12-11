import type { CleanlinessLevel } from '@/domain/student';
import { cn } from '@/shared/utils/cn';
import type { OnboardingDraft } from '../types';

const CLEANLINESS_LEVELS: readonly {
  level: CleanlinessLevel;
  label: string;
  description: string;
}[] = [
  {
    level: 1,
    label: '1 – Relaxed',
    description: 'Lived-in look; clutter rarely bothers me as long as pathways are clear.',
  },
  {
    level: 2,
    label: '2 – Easygoing',
    description: 'Comfortable resetting the room once a week before weekends.',
  },
  {
    level: 3,
    label: '3 – Balanced',
    description: 'Shared sink and common floor stay clear most days.',
  },
  {
    level: 4,
    label: '4 – Tidy & Organized',
    description: 'Items return to their spot daily and trash goes out before it overflows.',
  },
  {
    level: 5,
    label: '5 – Spotless Daily',
    description: 'Made bed, clean desk, and zero dishes left overnight.',
  },
];

export interface StepCleanlinessProps {
  draft: OnboardingDraft;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}

export function StepCleanliness({ draft, onChange }: StepCleanlinessProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-etown-navy text-sm font-semibold">
        How tidy do you keep shared living spaces?
      </legend>

      <div className="space-y-2.5">
        {CLEANLINESS_LEVELS.map((item) => {
          const selected = draft.cleanliness === item.level;
          return (
            <label
              key={item.level}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all',
                selected
                  ? 'border-jay-sky/55 bg-etown-blue/20 shadow-[0_0_20px_rgba(29,94,214,0.18)]'
                  : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]',
              )}
            >
              <input
                type="radio"
                name="cleanliness"
                value={item.level}
                checked={selected}
                onChange={() => onChange((prev) => ({ ...prev, cleanliness: item.level }))}
                className="accent-jay-sky mt-1 h-4 w-4 shrink-0"
              />
              <span className="space-y-0.5">
                <span className="text-etown-navy block text-sm font-semibold">{item.label}</span>
                <span className="text-ink-muted block text-xs leading-relaxed">
                  {item.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
