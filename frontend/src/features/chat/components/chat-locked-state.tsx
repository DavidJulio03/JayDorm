import Link from 'next/link';
import { ArrowLeft, Compass, Lock } from 'lucide-react';
import type { ChatAccessDeniedReason } from '@/domain/match';
import { Card } from '@/shared/ui';
import { LOCKED_STATE_COPY } from '../utils/chat-formatters';

export interface ChatLockedStateProps {
  reason: ChatAccessDeniedReason;
}

export function ChatLockedState({ reason }: ChatLockedStateProps) {
  const copy = LOCKED_STATE_COPY[reason];

  return (
    <Card className="mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center">
      <div className="border-jay-sky/25 bg-etown-blue/20 text-jay-sky mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border">
        <Lock className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-etown-navy text-2xl font-bold">{copy.title}</h1>
      <p className="text-ink-muted mt-2 max-w-md text-sm">{copy.description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/matches"
          className="bg-etown-blue hover:bg-etown-blue-hover focus-visible:outline-jay-sky inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(29,94,214,0.3)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 [&>svg]:shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Matches
        </Link>
        <Link
          href="/discover"
          className="text-etown-navy focus-visible:outline-jay-sky inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-white/[0.11] focus-visible:outline-2 focus-visible:outline-offset-2 [&>svg]:shrink-0"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          Explore Discover
        </Link>
      </div>
    </Card>
  );
}
