'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Avatar, Badge, Button } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import { isNavItemActive, MAIN_NAV_ITEMS } from './nav-items';

export interface SidebarNavProps {
  studentName: string;
  studentEmail: string;
  avatarUrl?: string;
  unreadMatchesCount?: number;
  onLogout?: () => void;
}

export function SidebarNav({
  studentName,
  studentEmail,
  avatarUrl,
  unreadMatchesCount = 0,
  onLogout,
}: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <aside className="bg-surface/75 hidden border-r border-white/[0.09] backdrop-blur-2xl md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col">
      <div className="space-y-2.5 border-b border-white/[0.08] px-5 py-5">
        <Link
          href="/discover"
          className="font-display text-etown-navy focus-visible:outline-jay-sky inline-flex items-center gap-2 text-xl font-extrabold tracking-tight focus-visible:outline-2"
        >
          <span>JayDorm</span>
        </Link>
        <div>
          <Badge variant="verified" />
        </div>
      </div>

      <nav aria-label="Desktop navigation" className="flex-1 space-y-1.5 px-3 py-4">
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
                'focus-visible:outline-jay-sky flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2',
                active
                  ? 'bg-etown-blue border border-white/15 text-white shadow-[0_6px_18px_rgba(29,94,214,0.32)]'
                  : 'text-ink hover:text-etown-navy border border-transparent hover:bg-white/[0.07]',
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {showBadge ? (
                <span
                  aria-label={`${unreadMatchesCount} unread chats`}
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-bold',
                    active ? 'text-etown-blue bg-white' : 'bg-etown-blue text-white',
                  )}
                >
                  {unreadMatchesCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/[0.08] p-4">
        <div className="flex items-center gap-3">
          <Avatar name={studentName || studentEmail} src={avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="text-etown-navy truncate text-sm font-semibold">
              {studentName || 'Blue Jay Student'}
            </p>
            <p className="text-ink-muted truncate text-xs">{studentEmail}</p>
          </div>
        </div>

        {onLogout ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-ink hover:text-etown-red w-full justify-start"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </Button>
        ) : null}
      </div>
    </aside>
  );
}
