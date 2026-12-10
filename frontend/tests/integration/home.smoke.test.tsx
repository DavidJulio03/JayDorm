import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import { expectNoA11yViolations } from '../setup/a11y';

describe('Home landing page (user POV)', () => {
  it('presents JayDorm for verified @etown.edu students, compatibility pillars, mutual chat rule, and a Get Started link', async () => {
    const { container } = render(<HomePage />);

    expect(screen.getByRole('heading', { name: /jaydorm/i })).toBeInTheDocument();
    expect(screen.getAllByText(/@etown\.edu/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/elizabethtown college/i).length).toBeGreaterThanOrEqual(1);

    expect(screen.getByRole('heading', { name: /sleep schedule/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /cleanliness/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /noise/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /residence/i })).toBeInTheDocument();
    expect(screen.getByText(/mutual match required before messaging/i)).toBeInTheDocument();

    const startLink = screen.getByRole('link', { name: /get started/i });
    expect(startLink).toHaveAttribute('href', '/login');

    await expectNoA11yViolations(container);
  });
});
