import { describe, expect, it } from 'vitest';
import { cn } from '@/shared/utils/cn';

describe('cn utility', () => {
  it('joins conditional class names and omits falsy values', () => {
    const isActive = true;
    const isDisabled = false;

    expect(
      cn('rounded-xl', isActive && 'bg-etown-blue', isDisabled && 'opacity-50', undefined),
    ).toBe('rounded-xl bg-etown-blue');
  });

  it('resolves conflicting Tailwind utility classes cleanly', () => {
    expect(cn('px-2 py-1 text-sm', 'px-4 text-base')).toBe('py-1 px-4 text-base');
  });
});
