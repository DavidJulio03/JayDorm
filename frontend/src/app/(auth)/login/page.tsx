import type { Metadata } from 'next';
import { LoginScreen } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Sign In | JayDorm (@etown.edu)',
  description: 'Verify your Elizabethtown College @etown.edu email to join JayDorm.',
};

export default function LoginPage() {
  return <LoginScreen />;
}
