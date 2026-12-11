import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileWorkspace } from '@/features/profile';
import { createMockRepositories, MOCK_OTP_CODE, RETURNING_STUDENT_EMAIL } from '@/lib/repositories';
import { SessionProvider } from '@/lib/session';
import { expectNoA11yViolations } from '../setup/a11y';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
  }),
  usePathname: () => '/profile',
}));

async function authenticateMockRepos() {
  const repos = createMockRepositories({ storage: null });
  const session = await repos.auth.verifyOtp(RETURNING_STUDENT_EMAIL, MOCK_OTP_CODE);
  return { repos, student: session.student };
}

describe('Profile editor, Discover recalculation, and visibility pause (user & a11y POV)', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('displays read-only @etown.edu verification and live Discover card preview matching student habits', async () => {
    const { repos, student } = await authenticateMockRepos();
    const user = userEvent.setup();

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={student}>
        <ProfileWorkspace />
      </SessionProvider>,
    );

    expect(await screen.findByRole('heading', { name: /my profile/i })).toBeInTheDocument();
    expect(screen.getAllByText('Verified @etown.edu').length).toBeGreaterThanOrEqual(1);

    const emailInput = screen.getByLabelText(/verified @etown\.edu email/i);
    expect(emailInput).toHaveValue(RETURNING_STUDENT_EMAIL);
    expect(emailInput).toHaveAttribute('readonly');
    await user.type(emailInput, 'hacked');
    expect(emailInput).toHaveValue(RETURNING_STUDENT_EMAIL);

    const previewCard = screen.getByRole('article', { name: /discover profile preview/i });
    expect(within(previewCard).getByText('Maya Patel')).toBeInTheDocument();
    expect(within(previewCard).getByRole('img', { name: 'Maya Patel' })).toBeInTheDocument();
    expect(within(previewCard).getByText(/sophomore\s*·\s*computer science/i)).toBeInTheDocument();
    expect(within(previewCard).getByText(/myer hall/i)).toBeInTheDocument();
    expect(within(previewCard).getByText(/early bird/i)).toBeInTheDocument();
    expect(within(previewCard).getByText(/4\/5/i)).toBeInTheDocument();
    expect(within(previewCard).getByText(/jay lounge/i)).toBeInTheDocument();

    for (const sliderName of [
      /sleep schedule priority/i,
      /cleanliness priority/i,
      /noise & guests priority/i,
      /preferred etown residence priority/i,
    ]) {
      expect(screen.getByRole('slider', { name: sliderName })).toHaveAttribute('aria-describedby');
    }

    const avatarInput = screen.getByLabelText(/avatar image url/i);
    await user.clear(avatarInput);
    await user.type(avatarInput, 'not-a-url');
    expect(within(previewCard).getByRole('img', { name: 'Maya Patel' })).toBeInTheDocument();

    await expectNoA11yViolations(container);
  });

  it('enforces max 3 Etown residences, updates preview & habits, and recalculates Discover rankings', async () => {
    const { repos, student } = await authenticateMockRepos();
    const user = userEvent.setup();

    const beforeCandidates = await repos.discover.getCandidates();
    expect(beforeCandidates[0]?.profile.id).toBe('peer-elena-myer');
    expect(beforeCandidates[0]?.compatibility.totalScore).toBe(95);

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={student}>
        <ProfileWorkspace />
      </SessionProvider>,
    );

    expect(await screen.findByText(/2 \/ 3 selected/i)).toBeInTheDocument();

    const schlosserBtn = screen.getByRole('button', { name: /schlosser residence hall/i });
    const hackmanBtn = screen.getByRole('button', { name: /vera hackman apartments/i });
    await user.click(schlosserBtn);
    expect(screen.getByText(/3 \/ 3 selected/i)).toBeInTheDocument();
    expect(hackmanBtn).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /myer residence hall/i }));
    await user.click(screen.getByRole('button', { name: /founders residence hall/i }));
    await user.click(screen.getByRole('button', { name: /schlosser residence hall/i }));
    expect(hackmanBtn).not.toBeDisabled();

    await user.click(hackmanBtn);
    expect(hackmanBtn).toHaveAttribute('aria-pressed', 'true');

    await user.selectOptions(screen.getByLabelText(/^sleep schedule$/i), 'night-owl');
    const lightCheckbox = screen.getByRole('checkbox', {
      name: /sensitive to lights or alarms/i,
    });
    if ((lightCheckbox as HTMLInputElement).checked) {
      await user.click(lightCheckbox);
    }
    await user.selectOptions(screen.getByLabelText(/cleanliness level/i), '3');
    await user.selectOptions(screen.getByLabelText(/noise preference/i), 'social');
    await user.selectOptions(screen.getByLabelText(/guests policy/i), 'anytime');

    const bioInput = screen.getByLabelText(/short bio/i);
    await user.clear(bioInput);
    await user.type(
      bioInput,
      'Looking for an apartment-style suite at Vera Hackman with late study hours.',
    );
    await user.click(screen.getByRole('button', { name: /campus hall first/i }));

    const previewCard = screen.getByRole('article', { name: /discover profile preview/i });
    expect(within(previewCard).getByText('Vera Hackman')).toBeInTheDocument();
    expect(within(previewCard).getByText(/night owl/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(/profile and roommate preferences saved/i);

    const afterCandidates = await repos.discover.getCandidates();
    expect(afterCandidates[0]?.profile.id).toBe('peer-liam-hackman');
    expect(afterCandidates[0]?.compatibility.totalScore).toBe(100);

    await expectNoA11yViolations(container);
  });

  it('blocks saving invalid profile fields with accessible Zod alerts and preserves stored profile', async () => {
    const { repos, student } = await authenticateMockRepos();
    const user = userEvent.setup();

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={student}>
        <ProfileWorkspace />
      </SessionProvider>,
    );

    const fullNameInput = await screen.findByLabelText(/full name/i);
    const bioInput = screen.getByLabelText(/short bio/i);
    await user.clear(fullNameInput);
    await user.clear(bioInput);
    await user.click(screen.getByRole('button', { name: /myer residence hall/i }));
    await user.click(screen.getByRole('button', { name: /founders residence hall/i }));
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(3);
    expect(fullNameInput).toHaveAttribute('aria-invalid', 'true');
    expect(bioInput).toHaveAttribute('aria-invalid', 'true');

    const stored = await repos.profile.getCurrentStudent();
    expect(stored?.fullName).toBe('Maya Patel');

    await expectNoA11yViolations(container);
  });

  it('toggles "Pause my profile" for Discover visibility while preserving existing mutual matches', async () => {
    const { repos, student } = await authenticateMockRepos();
    const user = userEvent.setup();

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={student}>
        <ProfileWorkspace />
      </SessionProvider>,
    );

    const pauseSwitch = await screen.findByRole('switch', { name: /pause my profile/i });
    expect(pauseSwitch).toHaveAttribute('aria-checked', 'false');

    await user.click(pauseSwitch);

    await waitFor(() => {
      expect(pauseSwitch).toHaveAttribute('aria-checked', 'true');
    });
    expect(screen.getByText(/your profile is currently hidden from discover/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/paused/i);
    expect((await repos.profile.getCurrentStudent())?.isPaused).toBe(true);

    const activeMatches = await repos.matchChat.getMatches();
    expect(activeMatches.some((match) => match.matchId === 'match-seed-chloe')).toBe(true);

    await expectNoA11yViolations(container);

    await user.click(pauseSwitch);
    await waitFor(() => {
      expect(pauseSwitch).toHaveAttribute('aria-checked', 'false');
    });
    expect((await repos.profile.getCurrentStudent())?.isPaused).toBe(false);
  });

  it('logs out cleanly and redirects to /login', async () => {
    const { repos, student } = await authenticateMockRepos();
    const user = userEvent.setup();

    render(
      <SessionProvider repositories={repos} initialStudent={student}>
        <ProfileWorkspace />
      </SessionProvider>,
    );

    const logoutButton = await screen.findByRole('button', { name: /log out/i });
    await user.click(logoutButton);

    await waitFor(async () => {
      expect(await repos.profile.getCurrentStudent()).toBeNull();
    });
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });
});
