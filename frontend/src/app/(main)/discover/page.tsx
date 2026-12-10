import type { Metadata } from 'next';
import { Badge, Card } from '@/shared/ui';

export const metadata: Metadata = {
  title: 'Discover Roommates | JayDorm',
  description: 'Explore Elizabethtown College roommates ranked by living compatibility.',
};

export default function DiscoverPage() {
  return (
    <section aria-labelledby="discover-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="discover-heading" className="font-display text-etown-navy text-2xl font-bold">
            Discover Blue Jay Roommates
          </h1>
          <p className="text-ink-muted text-sm">
            Verified @etown.edu profiles ranked from highest to lowest living compatibility.
          </p>
        </div>
        <Badge variant="verified" />
      </div>

      <Card>
        <p className="text-etown-navy text-sm font-medium">
          Your compatibility profile is ready. The interactive swipe deck arrives in Phase 5.
        </p>
      </Card>
    </section>
  );
}
