import type { Metadata } from 'next';
import { ProfileWorkspace } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Profile & Preferences | JayDorm',
  description:
    'Preview your verified @etown.edu card, adjust roommate habits and residences, or pause your Discover profile.',
};

export default function ProfilePage() {
  return <ProfileWorkspace />;
}
