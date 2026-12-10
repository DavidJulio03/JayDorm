'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { StudentProfile } from '@/domain/student';
import { useSession, type SessionStatus } from '@/lib/session';
import { Card, Skeleton } from '@/shared/ui';
import type { AuthGateMode } from '../types';

export interface AuthGateProps {
  mode: AuthGateMode;
  redirectIfCompleted?: boolean;
  children: ReactNode;
}

function resolveGateRedirect(options: {
  mode: AuthGateMode;
  redirectIfCompleted: boolean;
  status: SessionStatus;
  student: StudentProfile | null;
}): string | null {
  const { mode, redirectIfCompleted, status, student } = options;
  if (status === 'loading') {
    return null;
  }

  if (mode === 'guest-only') {
    if (status === 'authenticated' && student) {
      return student.onboardingCompleted ? '/discover' : '/onboarding';
    }
    return null;
  }

  if (status !== 'authenticated' || !student) {
    return '/login';
  }
  if (mode === 'require-authenticated') {
    return redirectIfCompleted && student.onboardingCompleted ? '/discover' : null;
  }
  return student.onboardingCompleted ? null : '/onboarding';
}

export function AuthGate({ mode, redirectIfCompleted = false, children }: AuthGateProps) {
  const router = useRouter();
  const { status, student } = useSession();

  const redirectTarget = resolveGateRedirect({
    mode,
    redirectIfCompleted,
    status,
    student,
  });

  useEffect(() => {
    if (redirectTarget) {
      router.replace(redirectTarget);
    }
  }, [redirectTarget, router]);

  if (status === 'loading' || redirectTarget !== null) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Checking Elizabethtown session"
        className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center p-6"
      >
        <Card className="w-full space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-3/4" />
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
