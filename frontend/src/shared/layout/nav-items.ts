import type { LucideIcon } from 'lucide-react';
import { Flame, HeartHandshake, MessageSquareHeart, UserRound } from 'lucide-react';

export type NavItemKey = 'discover' | 'matches' | 'chat' | 'profile';

export interface MainNavItem {
  key: NavItemKey;
  label: string;
  href: string;
  icon: LucideIcon;
}

export const MAIN_NAV_ITEMS: readonly MainNavItem[] = [
  {
    key: 'discover',
    label: 'Discover',
    href: '/discover',
    icon: Flame,
  },
  {
    key: 'matches',
    label: 'Matches',
    href: '/matches',
    icon: HeartHandshake,
  },
  {
    key: 'chat',
    label: 'Chat',
    href: '/matches',
    icon: MessageSquareHeart,
  },
  {
    key: 'profile',
    label: 'Profile',
    href: '/profile',
    icon: UserRound,
  },
];

export function isNavItemActive(pathname: string | null, key: NavItemKey): boolean {
  if (!pathname) {
    return false;
  }
  if (key === 'discover') {
    return pathname.startsWith('/discover');
  }
  if (key === 'matches') {
    return pathname === '/matches';
  }
  if (key === 'chat') {
    return pathname.startsWith('/chat');
  }
  return pathname.startsWith('/profile');
}
