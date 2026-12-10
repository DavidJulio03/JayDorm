import type { StudentProfile } from '@/domain/student';

export type AuthStep = 'email' | 'awaiting-otp';

export type AuthGateMode = 'guest-only' | 'require-authenticated' | 'require-onboarding-complete';

export interface EtownLoginFormProps {
  onAuthenticated?: (student: StudentProfile) => void;
}
