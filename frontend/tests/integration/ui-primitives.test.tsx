import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Avatar, Badge, Button, Card, EmptyState, ProgressBar, Skeleton } from '@/shared/ui';
import { expectNoA11yViolations } from '../setup/a11y';

describe('shared/ui primitives (user & a11y POV)', () => {
  it('handles Button interactions, disabled, loading state, variants, and accessibility', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    const { container, rerender } = render(
      <div className="space-x-2">
        <Button onClick={handleClick} variant="primary" size="md">
          Send Match
        </Button>
        <Button variant="secondary" size="sm">
          Skip
        </Button>
        <Button variant="ghost" size="lg">
          Details
        </Button>
        <Button variant="danger">Unmatch</Button>
        <Button variant="match">Accept</Button>
      </div>,
    );

    await user.click(screen.getByRole('button', { name: /send match/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
    await expectNoA11yViolations(container);

    rerender(
      <Button onClick={handleClick} disabled>
        Disabled Action
      </Button>,
    );
    const disabledBtn = screen.getByRole('button', { name: /disabled action/i });
    expect(disabledBtn).toBeDisabled();
    await user.click(disabledBtn);
    expect(handleClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={handleClick} isLoading>
        Saving Preferences
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: /saving preferences/i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('keeps Button icon and text horizontally aligned without a stacking wrapper', async () => {
    const { container } = render(
      <Button variant="secondary" size="sm">
        <svg data-testid="btn-icon" aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" />
        Log out
      </Button>,
    );

    const button = screen.getByRole('button', { name: /log out/i });
    const icon = screen.getByTestId('btn-icon');
    expect(button).toHaveClass('inline-flex', 'items-center');
    expect(icon.parentElement).toBe(button);

    await expectNoA11yViolations(container);
  });

  it('renders Badge variants including @etown.edu verification and compatibility tiers', async () => {
    const { container } = render(
      <div>
        <Badge variant="verified" />
        <Badge variant="compatibility" score={92} />
        <Badge variant="compatibility" score={68} />
        <Badge variant="compatibility" score={42} />
        <Badge variant="residence">Myer Hall</Badge>
        <Badge variant="neutral">Junior</Badge>
      </div>,
    );

    expect(screen.getByText(/@etown\.edu/i)).toBeInTheDocument();
    expect(screen.getByText('92% Match')).toHaveAttribute('data-tier', 'high');
    expect(screen.getByText('68% Match')).toHaveAttribute('data-tier', 'mid');
    expect(screen.getByText('42% Match')).toHaveAttribute('data-tier', 'low');
    expect(screen.getByText('Myer Hall')).toBeInTheDocument();
    expect(screen.getByText('Junior')).toBeInTheDocument();

    await expectNoA11yViolations(container);
  });

  it('renders Card semantic element and Avatar image or initials fallback', async () => {
    const { container } = render(
      <Card as="article" className="custom-card">
        <Avatar name="Maya Chen" />
        <Avatar name="Liam Parker" src="/avatars/liam.png" />
      </Card>,
    );

    expect(screen.getByRole('article')).toHaveClass('custom-card');
    expect(screen.getByRole('img', { name: 'Maya Chen' })).toHaveTextContent('MC');
    expect(screen.getByRole('img', { name: 'Liam Parker' })).toHaveAttribute(
      'src',
      expect.stringContaining('liam.png'),
    );

    await expectNoA11yViolations(container);
  });

  it('renders accessible ProgressBar, EmptyState action, and decorative Skeleton', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    const { container } = render(
      <div>
        <ProgressBar value={2} max={6} label="Step 2 of 6" />
        <EmptyState
          title="No more profiles right now"
          description="Adjust your residence filters to see more verified Blue Jays."
          actionLabel="Reset filters"
          onAction={onReset}
        />
        <Skeleton className="h-6 w-32" />
      </div>,
    );

    const progress = screen.getByRole('progressbar', { name: /step 2 of 6/i });
    expect(progress).toHaveAttribute('aria-valuenow', '2');
    expect(progress).toHaveAttribute('aria-valuemin', '0');
    expect(progress).toHaveAttribute('aria-valuemax', '6');

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);

    const skeleton = container.querySelector('[aria-hidden="true"]');
    expect(skeleton).toBeInTheDocument();

    await expectNoA11yViolations(container);
  });
});
