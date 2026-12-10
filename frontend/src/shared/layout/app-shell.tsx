import type { ReactNode } from 'react';
import { BottomNav } from './bottom-nav';
import { SidebarNav } from './sidebar-nav';

export interface AppShellProps {
  studentName: string;
  studentEmail: string;
  avatarUrl?: string;
  unreadMatchesCount?: number;
  onLogout?: () => void;
  children: ReactNode;
}

export function AppShell({
  studentName,
  studentEmail,
  avatarUrl,
  unreadMatchesCount = 0,
  onLogout,
  children,
}: AppShellProps) {
  return (
    <div className="bg-canvas min-h-screen">
      <SidebarNav
        studentName={studentName}
        studentEmail={studentEmail}
        avatarUrl={avatarUrl}
        unreadMatchesCount={unreadMatchesCount}
        onLogout={onLogout}
      />
      <main className="min-h-screen pb-20 md:pb-8 md:pl-60">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">{children}</div>
      </main>
      <BottomNav unreadMatchesCount={unreadMatchesCount} />
    </div>
  );
}
