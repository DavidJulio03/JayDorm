import type { Metadata } from 'next';
import { DiscoverWorkspace } from '@/features/discover';

export const metadata: Metadata = {
  title: 'Discover Roommates | JayDorm',
  description: 'Explore Elizabethtown College roommates ranked by living compatibility.',
};

export default function DiscoverPage() {
  return <DiscoverWorkspace />;
}
