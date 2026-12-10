import type { ReactNode } from 'react';
import { ProtectedShell } from './protected-shell';

export default function MainLayout({ children }: { children: ReactNode }) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
