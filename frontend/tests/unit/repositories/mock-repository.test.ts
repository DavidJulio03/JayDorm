import { describe, expect, it } from 'vitest';
import { MOCK_OTP_CODE, RETURNING_STUDENT_EMAIL, createMockRepositories } from '@/lib/repositories';

describe('repositories: mock repository contract & Etown domain invariants', () => {
  it('enforces @etown.edu exclusivity, normalizes email, and verifies OTP for new vs returning students', async () => {
    const repos = createMockRepositories({ storage: null });

    await expect(repos.auth.requestOtp('student@gmail.com')).rejects.toThrow(/@etown\.edu/i);

    const otpResponse = await repos.auth.requestOtp('  Alex.Jay@ETOWN.EDU ');
    expect(otpResponse).toEqual({ sent: true, expiresInSeconds: 300 });

    await expect(repos.auth.verifyOtp('alex.jay@etown.edu', '000000')).rejects.toThrow(
      /invalid verification code/i,
    );

    const newSession = await repos.auth.verifyOtp('alex.jay@etown.edu', MOCK_OTP_CODE);
    expect(newSession.student.email).toBe('alex.jay@etown.edu');
    expect(newSession.student.emailVerified).toBe(true);
    expect(newSession.student.onboardingCompleted).toBe(false);

    await repos.auth.logout();
    expect(await repos.profile.getCurrentStudent()).toBeNull();

    const returningSession = await repos.auth.verifyOtp(RETURNING_STUDENT_EMAIL, MOCK_OTP_CODE);
    expect(returningSession.student.email).toBe(RETURNING_STUDENT_EMAIL);
    expect(returningSession.student.onboardingCompleted).toBe(true);
  });

  it('updates student profile, ranks Discover descending by score, excludes paused peers, and filters candidates', async () => {
    const repos = createMockRepositories({ storage: null });
    await repos.auth.verifyOtp('alex.jay@etown.edu', MOCK_OTP_CODE);

    const updated = await repos.profile.updateCurrentStudent({
      fullName: 'Alex Jay',
      academicYear: 'freshman',
      major: 'Computer Science',
      bio: 'Clean habits, quiet study nights, and excited for Myer Hall.',
      habits: {
        sleepSchedule: 'early-bird',
        lightAndAlarmSensitive: true,
        cleanliness: 5,
        noiseLevel: 'quiet',
        guestsPolicy: 'rarely',
        preferredResidences: ['myer', 'founders'],
      },
      weights: {
        sleep: 40,
        cleanliness: 25,
        noise: 20,
        residence: 15,
      },
      onboardingCompleted: true,
    });

    expect(updated.onboardingCompleted).toBe(true);
    expect(updated.habits.preferredResidences).toEqual(['myer', 'founders']);

    const allCandidates = await repos.discover.getCandidates();
    expect(allCandidates.length).toBeGreaterThanOrEqual(4);
    expect(allCandidates.every((candidate) => !candidate.profile.isPaused)).toBe(true);

    for (let index = 1; index < allCandidates.length; index += 1) {
      const prev = allCandidates[index - 1];
      const current = allCandidates[index];
      expect(prev!.compatibility.totalScore).toBeGreaterThanOrEqual(
        current!.compatibility.totalScore,
      );
    }

    const hackmanOnly = await repos.discover.getCandidates({ residence: 'hackman' });
    expect(hackmanOnly.length).toBeGreaterThanOrEqual(1);
    expect(
      hackmanOnly.every((candidate) =>
        candidate.profile.habits.preferredResidences.includes('hackman'),
      ),
    ).toBe(true);

    const highScoreOnly = await repos.discover.getCandidates({ minScore: 80 });
    expect(highScoreOnly.every((candidate) => candidate.compatibility.totalScore >= 80)).toBe(true);

    const seniorOnly = await repos.discover.getCandidates({ year: 'senior' });
    expect(seniorOnly.every((candidate) => candidate.profile.academicYear === 'senior')).toBe(true);
  });

  it('creates mutual matches on reciprocal likes and enforces the mutual-match chat gate', async () => {
    const repos = createMockRepositories({ storage: null });
    await repos.auth.verifyOtp(RETURNING_STUDENT_EMAIL, MOCK_OTP_CODE);

    const unknownResult = await repos.matchChat.getMessages('unknown-id');
    expect(unknownResult).toEqual({ allowed: false, reason: 'NOT_FOUND' });

    const pendingResult = await repos.matchChat.getMessages('match-seed-pending');
    expect(pendingResult).toEqual({ allowed: false, reason: 'PENDING_MUTUAL_MATCH' });

    const seedChat = await repos.matchChat.getMessages('match-seed-chloe');
    expect(seedChat.allowed).toBe(true);
    if (seedChat.allowed) {
      expect(seedChat.messages.length).toBeGreaterThanOrEqual(1);
    }

    await expect(repos.matchChat.sendMessage('match-seed-chloe', '   ')).rejects.toThrow(
      /write a message/i,
    );
    await expect(repos.matchChat.sendMessage('match-seed-pending', 'Hello?')).rejects.toThrow(
      /mutual match/i,
    );

    const sent = await repos.matchChat.sendMessage('match-seed-chloe', 'Hi Chloe!');
    expect(sent.body).toBe('Hi Chloe!');

    const matchesAfterSend = await repos.matchChat.getMatches();
    const chloeMatch = matchesAfterSend.find((item) => item.matchId === 'match-seed-chloe');
    expect(chloeMatch?.lastMessagePreview).toBe('Hi Chloe!');

    const passResult = await repos.discover.submitSwipe('peer-liam-hackman', 'pass');
    expect(passResult.isMutualMatch).toBe(false);

    const mutualSwipe = await repos.discover.submitSwipe('peer-elena-myer', 'like');
    expect(mutualSwipe.isMutualMatch).toBe(true);
    expect(mutualSwipe.match?.peer.id).toBe('peer-elena-myer');

    const matchesAfterLike = await repos.matchChat.getMatches();
    expect(matchesAfterLike.some((item) => item.peer.id === 'peer-elena-myer')).toBe(true);

    await repos.matchChat.unmatch('match-seed-chloe');
    const afterUnmatch = await repos.matchChat.getMessages('match-seed-chloe');
    expect(afterUnmatch).toEqual({ allowed: false, reason: 'UNMATCHED' });

    const matchesAfterUnmatch = await repos.matchChat.getMatches();
    expect(matchesAfterUnmatch.some((item) => item.matchId === 'match-seed-chloe')).toBe(false);
  });
});
