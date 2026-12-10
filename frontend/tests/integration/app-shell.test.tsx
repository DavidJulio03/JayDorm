import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from '@/shared/layout';
import { expectNoA11yViolations } from '../setup/a11y';

let mockPathname = '/discover';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('AppShell responsive navigation layout (user & a11y POV)', () => {
  it('renders student identity, verified badge, main landmark, active navigation state, and passes axe-core', async () => {
    mockPathname = '/discover';
    const onLogout = vi.fn();

    const { container } = render(
      <AppShell
        studentName="Maya Patel"
        studentEmail="maya.bluejay@etown.edu"
        unreadMatchesCount={2}
        onLogout={onLogout}
      >
        <h1>Discover Blue Jays</h1>
        <p>Ranked roommate suggestions appear here.</p>
      </AppShell>,
    );

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: /discover blue jays/i }),
    );
    expect(screen.getByText('Maya Patel')).toBeInTheDocument();
    expect(screen.getByText('maya.bluejay@etown.edu')).toBeInTheDocument();
    expect(screen.getByText(/verified @etown\.edu/i)).toBeInTheDocument();

    const desktopNav = screen.getByRole('navigation', { name: /desktop navigation/i });
    const mobileNav = screen.getByRole('navigation', { name: /mobile navigation/i });

    for (const nav of [desktopNav, mobileNav]) {
      const discoverLink = within(nav).getByRole('link', { name: /discover/i });
      const matchesLink = within(nav).getByRole('link', { name: /matches/i });
      const chatLink = within(nav).getByRole('link', { name: /chat/i });
      const profileLink = within(nav).getByRole('link', { name: /profile/i });

      expect(discoverLink).toHaveAttribute('href', '/discover');
      expect(discoverLink).toHaveAttribute('aria-current', 'page');
      expect(matchesLink).toHaveAttribute('href', '/matches');
      expect(matchesLink).not.toHaveAttribute('aria-current');
      expect(chatLink).toHaveAttribute('href', '/matches');
      expect(profileLink).toHaveAttribute('href', '/profile');
    }

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /log out/i }));
    expect(onLogout).toHaveBeenCalledTimes(1);

    await expectNoA11yViolations(container);
  });

  it('marks Chat active when viewing a mutual chat route', () => {
    mockPathname = '/chat/match-seed-chloe';

    render(
      <AppShell studentName="Maya Patel" studentEmail="maya.bluejay@etown.edu">
        <h1>Chat with Chloe</h1>
      </AppShell>,
    );

    const desktopNav = screen.getByRole('navigation', { name: /desktop navigation/i });
    expect(within(desktopNav).getByRole('link', { name: /chat/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(desktopNav).getByRole('link', { name: /matches/i })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
