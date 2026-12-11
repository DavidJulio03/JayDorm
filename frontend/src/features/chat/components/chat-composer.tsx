import { useId, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

export interface ChatComposerProps {
  peerName: string;
  value: string;
  error: string | null;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
}

export function ChatComposer({
  peerName,
  value,
  error,
  inputRef,
  onChange,
  onSubmit,
}: ChatComposerProps) {
  const textareaId = useId();
  const errorId = `${textareaId}-error`;

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="border-t border-white/10 pt-4">
      <div className="space-y-1.5">
        <label htmlFor={textareaId} className="sr-only">
          Message {peerName}
        </label>
        <div className="flex items-end gap-3">
          <textarea
            id={textareaId}
            ref={inputRef}
            rows={2}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Write a message to ${peerName}...`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'text-etown-navy placeholder:text-ink-muted focus-visible:outline-jay-sky min-h-11 w-full resize-none rounded-2xl border bg-white/[0.05] px-3.5 py-2.5 text-sm shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
              error ? 'border-etown-red' : 'border-white/14',
            )}
          />
          <Button type="submit" variant="primary" size="md" className="h-11 shrink-0">
            <SendHorizontal className="h-4 w-4" aria-hidden="true" />
            Send
          </Button>
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-etown-red text-xs font-medium">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
