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
      className="bg-surface/85 fixed inset-x-3 bottom-3 z-30 mx-auto max-w-md rounded-2xl border border-white/[0.14] px-2 py-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl md:hidden"
    >
      <div className="grid grid-cols-4 gap-1">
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
                'focus-visible:outline-jay-sky relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all focus-visible:outline-2',
                active
                  ? 'border-jay-sky/30 bg-etown-blue/25 text-jay-sky border'
                  : 'text-ink-muted hover:text-etown-navy border border-transparent hover:bg-white/[0.06]',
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
