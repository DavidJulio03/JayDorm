import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { StudentProfile } from '@/domain/student';
import { ChatWorkspace } from '@/features/chat';
import { MatchesWorkspace } from '@/features/matches';
import {
  createMockRepositories,
  MOCK_OTP_CODE,
  RETURNING_STUDENT_EMAIL,
  type JayDormRepositories,
} from '@/lib/repositories';
import { SessionProvider } from '@/lib/session';
import { expectNoA11yViolations } from '../setup/a11y';

async function authenticateMockRepos(repositories?: JayDormRepositories) {
  const repos = repositories ?? createMockRepositories({ storage: null });
  const session = await repos.auth.verifyOtp(RETURNING_STUDENT_EMAIL, MOCK_OTP_CODE);
  return { repos, student: session.student };
}

function renderMatches(repos: JayDormRepositories, student: StudentProfile) {
  return render(
    <SessionProvider repositories={repos} initialStudent={student}>
      <MatchesWorkspace />
    </SessionProvider>,
  );
}

function renderChat(matchId: string, repos: JayDormRepositories, student: StudentProfile) {
  return render(
    <SessionProvider repositories={repos} initialStudent={student}>
      <ChatWorkspace matchId={matchId} />
    </SessionProvider>,
  );
}

describe('Matches list and mutual-match locked chat flow (user & a11y POV)', () => {
  it('lists active mutual matches on /matches, excludes pending matches, and passes axe-core', async () => {
    const { repos, student } = await authenticateMockRepos();
    const { container } = renderMatches(repos, student);

    expect(
      await screen.findByRole('heading', { name: 'Chloe Miller', level: 2 }),
    ).toBeInTheDocument();

    const chloeCard = screen.getByRole('article', { name: /mutual match with chloe miller/i });
    expect(within(chloeCard).getByText('89% Match')).toBeInTheDocument();
    expect(within(chloeCard).getByText(/verified @etown\.edu/i)).toBeInTheDocument();
    expect(within(chloeCard).getByText('Schlosser Hall')).toBeInTheDocument();
    expect(
      within(chloeCard).getByText(/are you looking at quiet floors in schlosser or myer\?/i),
    ).toBeInTheDocument();
    expect(within(chloeCard).getByText('1 unread')).toBeInTheDocument();
    expect(within(chloeCard).getByText(/early-bird schedule/i)).toBeInTheDocument();
    expect(
      within(chloeCard).getByRole('link', { name: /open chat with chloe miller/i }),
    ).toHaveAttribute('href', '/chat/match-seed-chloe');

    expect(screen.queryByText(/ethan ward/i)).not.toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it('shows empty state with CTA to /discover when no matches exist and recovers from load errors', async () => {
    const user = userEvent.setup();
    const { repos, student } = await authenticateMockRepos();
    await repos.matchChat.unmatch('match-seed-chloe');

    const emptyView = renderMatches(repos, student);
    expect(
      await screen.findByRole('heading', { name: /no mutual matches yet/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore discover/i })).toHaveAttribute(
      'href',
      '/discover',
    );
    await expectNoA11yViolations(emptyView.container);
    emptyView.unmount();

    const { repos: retryRepos, student: retryStudent } = await authenticateMockRepos();
    vi.spyOn(retryRepos.matchChat, 'getMatches').mockRejectedValueOnce(
      new Error('Network offline'),
    );

    renderMatches(retryRepos, retryStudent);
    expect(
      await screen.findByRole('heading', { name: /couldn't load your matches/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/network offline/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(
      await screen.findByRole('heading', { name: 'Chloe Miller', level: 2 }),
    ).toBeInTheDocument();
  });

  it('strictly locks chat for non-existent, pending, and unmatched conversations with safe /matches links', async () => {
    const { repos, student } = await authenticateMockRepos();

    const notFoundView = renderChat('non-existent-match', repos, student);
    expect(await screen.findByRole('heading', { name: /match not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to matches/i })).toHaveAttribute(
      'href',
      '/matches',
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^send$/i })).not.toBeInTheDocument();
    await expectNoA11yViolations(notFoundView.container);
    notFoundView.unmount();

    const pendingView = renderChat('match-seed-pending', repos, student);
    expect(
      await screen.findByRole('heading', { name: /chat locked until mutual match/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to matches/i })).toHaveAttribute(
      'href',
      '/matches',
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^send$/i })).not.toBeInTheDocument();
    await expectNoA11yViolations(pendingView.container);
    pendingView.unmount();

    await repos.matchChat.unmatch('match-seed-chloe');
    const unmatchedView = renderChat('match-seed-chloe', repos, student);
    expect(
      await screen.findByRole('heading', { name: /conversation closed/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to matches/i })).toHaveAttribute(
      'href',
      '/matches',
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^send$/i })).not.toBeInTheDocument();
    await expectNoA11yViolations(unmatchedView.container);
  });

  it('displays shared-affinity icebreakers on a new mutual match and sends a selected prompt cleanly', async () => {
    const user = userEvent.setup();
    const { repos, student } = await authenticateMockRepos();
    const swipe = await repos.discover.submitSwipe('peer-elena-myer', 'like');
    expect(swipe.isMutualMatch).toBe(true);
    const matchId = swipe.match!.matchId;

    const { container } = renderChat(matchId, repos, student);

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('95% Match')).toBeInTheDocument();
    expect(screen.getByText(/verified @etown\.edu/i)).toBeInTheDocument();

    const icebreakersRegion = screen.getByRole('region', { name: /suggested icebreakers/i });
    expect(
      within(icebreakersRegion).getByRole('heading', { name: /break the ice/i }),
    ).toBeInTheDocument();
    const promptButtons = within(icebreakersRegion).getAllByRole('button');
    expect(promptButtons.length).toBeGreaterThanOrEqual(1);

    const chosenPrompt = promptButtons[0]!.textContent?.trim() ?? '';
    expect(chosenPrompt.length).toBeGreaterThan(10);

    await user.click(promptButtons[0]!);
    const composer = screen.getByRole('textbox', { name: /message elena rodriguez/i });
    expect(composer).toHaveValue(chosenPrompt);

    await user.click(screen.getByRole('button', { name: /^send$/i }));

    const log = screen.getByRole('log', { name: /messages with elena rodriguez/i });
    expect(within(log).getByText(chosenPrompt)).toBeInTheDocument();
    expect(composer).toHaveValue('');
    expect(
      screen.queryByRole('region', { name: /suggested icebreakers/i }),
    ).not.toBeInTheDocument();

    await waitFor(async () => {
      const persisted = await repos.matchChat.getMessages(matchId);
      expect(persisted.allowed).toBe(true);
      if (persisted.allowed) {
        expect(persisted.messages.map((item) => item.body)).toContain(chosenPrompt);
      }
    });

    await expectNoA11yViolations(container);
  });

  it('validates empty messages, supports Enter submit, retries failed delivery, and toggles quick profile modal', async () => {
    const user = userEvent.setup();
    const { repos, student } = await authenticateMockRepos();
    const { container } = renderChat('match-seed-chloe', repos, student);

    expect(
      await screen.findByRole('heading', { name: 'Chloe Miller', level: 1 }),
    ).toBeInTheDocument();
    const log = screen.getByRole('log', { name: /messages with chloe miller/i });
    expect(within(log).getByText('Hey Maya! Excited we matched on JayDorm.')).toBeInTheDocument();
    expect(
      within(log).getByText('Are you looking at quiet floors in Schlosser or Myer?'),
    ).toBeInTheDocument();

    const composer = screen.getByRole('textbox', { name: /message chloe miller/i });
    await user.type(composer, '   ');
    await user.click(screen.getByRole('button', { name: /^send$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/write a message before sending/i);
    expect(within(log).getAllByRole('listitem')).toHaveLength(2);

    await user.clear(composer);
    await user.type(composer, 'Hi Chloe! Myer quiet floor sounds great.{Enter}');

    expect(within(log).getByText('Hi Chloe! Myer quiet floor sounds great.')).toBeInTheDocument();
    expect(composer).toHaveValue('');

    const originalSend = repos.matchChat.sendMessage.bind(repos.matchChat);
    vi.spyOn(repos.matchChat, 'sendMessage')
      .mockRejectedValueOnce(new Error('Temporary delivery failure'))
      .mockImplementation((id, body) => originalSend(id, body));

    await user.type(composer, 'Can we meet at the Jay Lounge?');
    await user.click(screen.getByRole('button', { name: /^send$/i }));

    expect(await screen.findByText(/failed to send/i)).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: /^retry$/i });
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.queryByText(/failed to send/i)).not.toBeInTheDocument();
    });
    const afterRetry = await repos.matchChat.getMessages('match-seed-chloe');
    expect(afterRetry.allowed).toBe(true);
    if (afterRetry.allowed) {
      expect(afterRetry.messages.map((item) => item.body)).toContain(
        'Can we meet at the Jay Lounge?',
      );
    }

    await user.click(screen.getByRole('button', { name: /view profile/i }));
    const profileDialog = screen.getByRole('dialog', { name: 'Chloe Miller' });
    expect(within(profileDialog).getByText(/schlosser residence hall/i)).toBeInTheDocument();
    expect(
      within(profileDialog).getByText(/honors student who keeps snacks stocked/i),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await expectNoA11yViolations(container);
  });

  it('revokes chat access immediately on confirmed unmatch and removes peer from /matches', async () => {
    const user = userEvent.setup();
    const { repos, student } = await authenticateMockRepos();
    const chatView = renderChat('match-seed-chloe', repos, student);

    expect(
      await screen.findByRole('heading', { name: 'Chloe Miller', level: 1 }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^unmatch$/i }));
    const confirmDialog = screen.getByRole('dialog', { name: /unmatch with chloe miller\?/i });
    await expectNoA11yViolations(chatView.container);

    await user.click(within(confirmDialog).getByRole('button', { name: /confirm unmatch/i }));

    expect(
      await screen.findByRole('heading', { name: /conversation closed/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to matches/i })).toHaveAttribute(
      'href',
      '/matches',
    );
    expect(await repos.matchChat.getMatches()).toEqual([]);

    chatView.unmount();
    renderMatches(repos, student);
    expect(
      await screen.findByRole('heading', { name: /no mutual matches yet/i }),
    ).toBeInTheDocument();
  });
});
