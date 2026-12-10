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

  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={dimension.px}
        height={dimension.px}
        unoptimized
        className={cn(
          'border-etown-gray/60 shrink-0 rounded-full border object-cover',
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
        'border-etown-blue/20 bg-etown-blue/10 font-display text-etown-navy inline-flex shrink-0 items-center justify-center rounded-full border font-bold',
        dimension.classes,
        className,
      )}
    >
      {getInitials(name)}
    </div>
  );
}
