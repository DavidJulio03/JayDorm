import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DiscoverWorkspace } from '@/features/discover';
import {
  createMockRepositories,
  MOCK_OTP_CODE,
  RETURNING_STUDENT_EMAIL,
  type JayDormRepositories,
} from '@/lib/repositories';
import { SessionProvider } from '@/lib/session';
import { expectNoA11yViolations } from '../setup/a11y';

async function renderDiscover(repositories?: JayDormRepositories) {
  const activeRepos = repositories ?? createMockRepositories({ storage: null });
  const session = await activeRepos.auth.verifyOtp(RETURNING_STUDENT_EMAIL, MOCK_OTP_CODE);
  const view = render(
    <SessionProvider repositories={activeRepos} initialStudent={session.student}>
      <DiscoverWorkspace />
    </SessionProvider>,
  );
  return { repos: activeRepos, ...view };
}

function parseScoreText(text: string | null): number {
  const match = text?.match(/(\d+)%\s*Match/i);
  return match ? Number(match[1]) : -1;
}

describe('Discover minimalist photo-first compatibility swipe deck (user & a11y POV)', () => {
  it('displays photo, name, % match, and 4 key cards without clutter, ranked strictly descending', async () => {
    const user = userEvent.setup();
    const { container } = await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    const activeCard = screen.getByRole('article', { name: /elena rodriguez roommate profile/i });
    expect(within(activeCard).getByRole('img', { name: 'Elena Rodriguez' })).toBeInTheDocument();
    expect(within(activeCard).getByText('95% Match')).toBeInTheDocument();
    expect(within(activeCard).getByText(/verified @etown\.edu/i)).toBeInTheDocument();

    // Minimalist key cards on the main card
    expect(within(activeCard).getByText('Sleep')).toBeInTheDocument();
    expect(within(activeCard).getByText('Early Bird')).toBeInTheDocument();
    expect(within(activeCard).getByText('Cleanliness')).toBeInTheDocument();
    expect(within(activeCard).getByText('5/5')).toBeInTheDocument();
    expect(within(activeCard).getByText('Noise')).toBeInTheDocument();
    expect(within(activeCard).getByText('Quiet')).toBeInTheDocument();
    expect(within(activeCard).getByText('Residence')).toBeInTheDocument();
    expect(within(activeCard).getByText('Myer Hall')).toBeInTheDocument();

    // Heavy details and side panel stay out of the main card view
    expect(
      within(activeCard).queryByText(/looking forward to overlooking the dell/i),
    ).not.toBeInTheDocument();
    expect(
      within(activeCard).queryByRole('button', { name: /view full profile/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: /compatibility breakdown/i }),
    ).not.toBeInTheDocument();

    await expectNoA11yViolations(container);

    const expectedOrder = [
      { name: 'Elena Rodriguez', minText: '95% Match' },
      { name: 'Noah Bennett', minText: '73% Match' },
      { name: 'Sofia Chen', minText: '68% Match' },
      { name: 'Ethan Ward', minText: '44% Match' },
      { name: 'Liam Okafor', minText: '38% Match' },
    ];

    const observedScores: number[] = [];
    for (const candidate of expectedOrder) {
      const heading = await screen.findByRole('heading', { name: candidate.name, level: 2 });
      expect(heading).toBeInTheDocument();
      const card = screen.getByRole('article', { name: new RegExp(candidate.name, 'i') });
      const badge = within(card).getByText(candidate.minText);
      observedScores.push(parseScoreText(badge.textContent));

      await user.click(screen.getByRole('button', { name: /^pass$/i }));
    }

    expect(observedScores).toEqual([95, 73, 68, 44, 38]);
    for (let index = 0; index < observedScores.length - 1; index += 1) {
      expect(observedScores[index]!).toBeGreaterThanOrEqual(observedScores[index + 1]!);
    }

    expect(
      await screen.findByRole('heading', { name: /reviewed all available profiles/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view my matches/i })).toHaveAttribute(
      'href',
      '/matches',
    );
    await expectNoA11yViolations(container);
  });

  it('passes candidates using ArrowLeft and Pass button without creating matches or opening modals', async () => {
    const user = userEvent.setup();
    await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    await user.keyboard('{ArrowLeft}');
    expect(
      await screen.findByRole('heading', { name: 'Noah Bennett', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^pass$/i }));
    expect(
      await screen.findByRole('heading', { name: 'Sofia Chen', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('handles non-mutual Like via button and ArrowRight without unlocking a mutual match or chat', async () => {
    const user = userEvent.setup();
    const { repos } = await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^pass$/i }));
    await screen.findByRole('heading', { name: 'Noah Bennett', level: 2 });
    await user.click(screen.getByRole('button', { name: /^pass$/i }));
    await screen.findByRole('heading', { name: 'Sofia Chen', level: 2 });

    await user.click(screen.getByRole('button', { name: /^like$/i }));
    expect(
      await screen.findByRole('heading', { name: 'Ethan Ward', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(
      await screen.findByRole('heading', { name: 'Liam Okafor', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const activeMatches = await repos.matchChat.getMatches();
    expect(activeMatches.map((match) => match.peer.id)).toEqual(['peer-chloe-schlosser']);
  });

  it('opens the mutual match celebration modal with direct chat link on mutual Like and advances after Keep Exploring', async () => {
    const user = userEvent.setup();
    const { container } = await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^like$/i }));

    const dialog = await screen.findByRole('dialog', { name: /it's a mutual match/i });
    expect(within(dialog).getAllByText('Elena Rodriguez').length).toBeGreaterThanOrEqual(1);
    expect(within(dialog).getByText(/same top dorm: myer residence hall/i)).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /send a message/i })).toHaveAttribute(
      'href',
      '/chat/match-student-maya-patel-peer-elena-myer',
    );

    await expectNoA11yViolations(container);

    await user.click(within(dialog).getByRole('button', { name: /keep exploring/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      await screen.findByRole('heading', { name: 'Noah Bennett', level: 2 }),
    ).toBeInTheDocument();
  });

  it('reveals full bio, Etown residences, and 4-dimension breakdown inside Details modal, suppresses shortcuts, and restores focus', async () => {
    const user = userEvent.setup();
    const { container } = await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    const detailsButton = screen.getByRole('button', { name: /^details$/i });
    await user.click(detailsButton);

    const dialog = await screen.findByRole('dialog', { name: /elena rodriguez/i });
    expect(
      within(dialog).getByText(/early riser, organized study space, and looking forward/i),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Myer Residence Hall')).toBeInTheDocument();
    expect(within(dialog).getByText(/founders residence hall/i)).toBeInTheDocument();
    const breakdownSection = within(dialog).getByRole('region', {
      name: /compatibility breakdown/i,
    });
    expect(within(breakdownSection).getByText('Sleep Schedule')).toBeInTheDocument();
    expect(within(breakdownSection).getByText('Cleanliness')).toBeInTheDocument();
    expect(within(breakdownSection).getByText('Noise & Guests')).toBeInTheDocument();
    expect(within(breakdownSection).getByText('Preferred Residence')).toBeInTheDocument();

    await expectNoA11yViolations(container);

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('dialog', { name: /elena rodriguez/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(detailsButton).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(await screen.findByRole('dialog', { name: /elena rodriguez/i })).toBeInTheDocument();
  });

  it('keeps filters collapsed by default behind the Filters toggle, applies filters cleanly, protects selects, and resets', async () => {
    const user = userEvent.setup();
    const { container } = await renderDiscover();

    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    const filtersToggle = screen.getByRole('button', { name: /filters/i });
    expect(filtersToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText(/minimum match/i)).not.toBeInTheDocument();

    await user.click(filtersToggle);
    expect(filtersToggle).toHaveAttribute('aria-expanded', 'true');

    const minMatchSelect = screen.getByLabelText(/minimum match/i);
    const yearSelect = screen.getByLabelText(/academic year/i);
    const residenceSelect = screen.getByLabelText(/preferred residence/i);

    await user.selectOptions(minMatchSelect, '85');
    expect(screen.getByRole('heading', { name: 'Elena Rodriguez', level: 2 })).toBeInTheDocument();

    await user.selectOptions(yearSelect, 'junior');
    expect(
      await screen.findByRole('heading', { name: /no roommates match these filters/i }),
    ).toBeInTheDocument();
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();

    await user.selectOptions(residenceSelect, 'hackman');
    expect(
      await screen.findByRole('heading', { name: 'Sofia Chen', level: 2 }),
    ).toBeInTheDocument();

    expect(residenceSelect).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('heading', { name: 'Sofia Chen', level: 2 })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^pass$/i }));
    expect(
      await screen.findByRole('heading', { name: 'Liam Okafor', level: 2 }),
    ).toBeInTheDocument();
  });

  it('shows a retryable error state when loading candidates fails and recovers on Try again', async () => {
    const user = userEvent.setup();
    const baseRepos = createMockRepositories({ storage: null });
    const getCandidatesSpy = vi
      .fn<JayDormRepositories['discover']['getCandidates']>()
      .mockRejectedValueOnce(new Error('Temporary network error'))
      .mockImplementation((filters) => baseRepos.discover.getCandidates(filters));

    const faultyRepos: JayDormRepositories = {
      ...baseRepos,
      discover: {
        ...baseRepos.discover,
        getCandidates: getCandidatesSpy,
      },
    };

    await renderDiscover(faultyRepos);

    expect(
      await screen.findByRole('heading', { name: /couldn't load roommates/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/temporary network error/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(
      await screen.findByRole('heading', { name: 'Elena Rodriguez', level: 2 }),
    ).toBeInTheDocument();
  });
});
