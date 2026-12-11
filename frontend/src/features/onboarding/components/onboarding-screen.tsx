'use client';

import { AuthGate } from '@/features/auth';
import { useSession } from '@/lib/session';
import { Badge } from '@/shared/ui';
import { OnboardingWizard } from './onboarding-wizard';

export function OnboardingScreen() {
  const { student } = useSession();

  return (
    <AuthGate mode="require-authenticated" redirectIfCompleted>
      <main className="mx-auto min-h-screen max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="verified" />
            {student?.email ? (
              <span className="glass-surface text-ink-muted rounded-full px-3 py-1 text-xs font-medium">
                {student.email}
              </span>
            ) : null}
          </div>
          <h1 className="font-display text-etown-navy text-3xl font-extrabold tracking-tight">
            Set up your Blue Jay living profile
          </h1>
          <p className="text-ink-muted text-sm leading-relaxed">
            Your answers stay transparent and power compatibility scores in Discover.
          </p>
        </header>

        <OnboardingWizard />
      </main>
    </AuthGate>
  );
}
