import { useId } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

export interface ProfilePauseCardProps {
  isPaused: boolean;
  isUpdating: boolean;
  pauseMessage: string | null;
  pauseError: string | null;
  onToggle: () => void;
}

export function ProfilePauseCard({
  isPaused,
  isUpdating,
  pauseMessage,
  pauseError,
  onToggle,
}: ProfilePauseCardProps) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <Card className="border-etown-gray/80 bg-surface space-y-3 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isPaused ? (
              <EyeOff className="text-etown-navy h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Eye className="text-jay-sky h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span id={labelId} className="font-display text-etown-navy text-sm font-bold">
              Pause my profile (I found a roommate)
            </span>
          </div>
          <p id={descriptionId} className="text-ink-muted text-xs leading-relaxed">
            Hide your card from Discover recommendations while keeping all existing mutual matches
            and roommate chats unlocked.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isPaused}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
          disabled={isUpdating}
          onClick={onToggle}
          className={cn(
            'focus-visible:outline-etown-blue relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
            isPaused ? 'bg-etown-blue' : 'bg-white/25 ring-1 ring-white/20',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'bg-surface block h-5 w-5 rounded-full shadow-xs transition-transform',
              isPaused ? 'translate-x-5' : 'translate-x-0',
            )}
          />
        </button>
      </div>

      {isPaused ? (
        <div className="border-match-mid/40 bg-match-mid/15 text-etown-navy rounded-xl border px-3.5 py-2.5 text-xs font-medium">
          Your profile is currently hidden from Discover. Existing mutual matches remain open.
        </div>
      ) : null}

      {pauseMessage ? (
        <p role="status" aria-live="polite" className="text-match-high text-xs font-semibold">
          {pauseMessage}
        </p>
      ) : null}

      {pauseError ? (
        <p role="alert" className="text-etown-red text-xs font-medium">
          {pauseError}
        </p>
      ) : null}
    </Card>
  );
}
