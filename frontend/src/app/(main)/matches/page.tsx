import type { Metadata } from 'next';
import { MatchesWorkspace } from '@/features/matches';

export const metadata: Metadata = {
  title: 'Matches | JayDorm',
  description: 'Review your mutual Elizabethtown College roommate matches and start chatting.',
};

export default function MatchesPage() {
  return <MatchesWorkspace />;
}
