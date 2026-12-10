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
      <div className="border-etown-blue/20 bg-etown-blue/10 text-etown-navy mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border">
        <Lock className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-etown-navy text-2xl font-bold">{copy.title}</h1>
      <p className="text-ink-muted mt-2 max-w-md text-sm">{copy.description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/matches"
          className="bg-etown-blue hover:bg-etown-navy focus-visible:outline-etown-blue inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Matches
        </Link>
        <Link
          href="/discover"
          className="border-etown-gray bg-surface text-etown-navy hover:bg-canvas focus-visible:outline-etown-blue inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          Explore Discover
        </Link>
      </div>
    </Card>
  );
}
