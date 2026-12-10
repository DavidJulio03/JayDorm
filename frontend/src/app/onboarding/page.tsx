import type { Metadata } from 'next';
import { OnboardingScreen } from '@/features/onboarding';

export const metadata: Metadata = {
  title: 'Living Preferences Onboarding | JayDorm',
  description:
    'Complete your Elizabethtown College roommate habits, residence preferences, and matching priorities.',
};

export default function OnboardingPage() {
  return <OnboardingScreen />;
}
