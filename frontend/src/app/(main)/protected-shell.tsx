'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthGate } from '@/features/auth';
import { useSession } from '@/lib/session';
import { AppShell } from '@/shared/layout';

export function ProtectedShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { student, logout } = useSession();

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <AuthGate mode="require-onboarding-complete">
      <AppShell
        studentName={student?.fullName ?? 'Blue Jay Student'}
        studentEmail={student?.email ?? 'student@etown.edu'}
        avatarUrl={student?.avatarUrl}
        onLogout={() => void handleLogout()}
      >
        {children}
      </AppShell>
    </AuthGate>
  );
}
