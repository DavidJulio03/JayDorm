import Image from 'next/image';
import { cn } from '@/shared/utils/cn';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  className?: string;
}

const SIZE_MAP: Record<AvatarSize, { px: number; classes: string }> = {
  sm: { px: 36, classes: 'h-9 w-9 text-xs' },
  md: { px: 48, classes: 'h-12 w-12 text-sm' },
  lg: { px: 64, classes: 'h-16 w-16 text-lg' },
};

export function isRenderableImageSrc(src?: string): src is string {
  if (!src) {
    return false;
  }
  const trimmed = src.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const dimension = SIZE_MAP[size];
  const safeSrc = isRenderableImageSrc(src) ? src.trim() : null;

  if (safeSrc) {
    return (
      <Image
        src={safeSrc}
        alt={name}
        width={dimension.px}
        height={dimension.px}
        unoptimized
        className={cn(
          'shrink-0 rounded-full border border-white/20 object-cover object-top',
          dimension.classes,
          className,
        )}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        'bg-etown-blue/25 font-display text-etown-navy inline-flex shrink-0 items-center justify-center rounded-full border border-white/18 font-bold',
        dimension.classes,
        className,
      )}
    >
      {getInitials(name)}
    </div>
  );
}
