'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/utils/cn';
import { isNavItemActive, MAIN_NAV_ITEMS } from './nav-items';

export interface BottomNavProps {
  unreadMatchesCount?: number;
}

export function BottomNav({ unreadMatchesCount = 0 }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="border-etown-gray/70 bg-surface/95 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-xs md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {MAIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.key);
          const showBadge = item.key === 'chat' && unreadMatchesCount > 0;

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'focus-visible:outline-etown-blue relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-colors focus-visible:outline-2',
                active
                  ? 'text-etown-blue bg-etown-blue/10'
                  : 'text-ink-muted hover:text-etown-navy',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
              {showBadge ? (
                <span className="bg-etown-red absolute top-1.5 right-4 h-2 w-2 rounded-full" />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
