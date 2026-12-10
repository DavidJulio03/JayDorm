import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('next/font/google', () => ({
  Plus_Jakarta_Sans: () => ({
    variable: '--font-plus-jakarta-sans',
    className: 'font-display',
  }),
  Inter: () => ({
    variable: '--font-inter',
    className: 'font-sans',
  }),
}));

vi.mock('motion/react', async () => {
  return await import('./motion-mock');
});

afterEach(() => {
  cleanup();
});
