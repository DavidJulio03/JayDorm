import { describe, expect, it } from 'vitest';
import {
  buildChatIcebreakers,
  canOpenMatchChat,
  chatMessageBodySchema,
  type MutualMatch,
} from '@/domain/match';

function makeMatch(status: MutualMatch['status']): MutualMatch {
  return {
    matchId: 'match-1',
    status,
    matchedAt: '2026-12-10T12:00:00.000Z',
    peer: {
      id: 'stu-2',
      emailVerified: true,
      fullName: 'Liam Parker',
      academicYear: 'sophomore',
      major: 'Biology',
      bio: 'Early classes and clean room habits.',
      habits: {
        sleepSchedule: 'early-bird',
        lightAndAlarmSensitive: false,
        cleanliness: 4,
        noiseLevel: 'quiet',
        guestsPolicy: 'weekends',
        preferredResidences: ['myer'],
      },
      isPaused: false,
      onboardingCompleted: true,
    },
    compatibilityScore: 92,
    sharedHighlights: ['Same top dorm: Myer Residence Hall', 'Matching sleep schedule: Early Bird'],
    unreadCount: 0,
  };
}

describe('domain/match: mutual match lock, message schema, and icebreakers', () => {
  it('allows chat exclusively when mutual match status is matched', () => {
    expect(canOpenMatchChat(makeMatch('matched'))).toEqual({ allowed: true });
    expect(canOpenMatchChat(null)).toEqual({ allowed: false, reason: 'NOT_FOUND' });
    expect(canOpenMatchChat(undefined)).toEqual({ allowed: false, reason: 'NOT_FOUND' });
    expect(canOpenMatchChat(makeMatch('pending'))).toEqual({
      allowed: false,
      reason: 'PENDING_MUTUAL_MATCH',
    });
    expect(canOpenMatchChat(makeMatch('unmatched'))).toEqual({
      allowed: false,
      reason: 'UNMATCHED',
    });
  });

  it('trims chat messages and rejects empty, whitespace-only, or oversized bodies', () => {
    expect(chatMessageBodySchema.parse('  Hey! Excited about Myer Hall?  ')).toBe(
      'Hey! Excited about Myer Hall?',
    );
    expect(() => chatMessageBodySchema.parse('')).toThrow();
    expect(() => chatMessageBodySchema.parse('    \n\t  ')).toThrow();
    expect(() => chatMessageBodySchema.parse('a'.repeat(1001))).toThrow();
  });

  it('builds up to 3 conversation icebreakers from shared highlights or friendly Etown fallbacks', () => {
    const custom = buildChatIcebreakers(
      ['Same top dorm: Myer Residence Hall', 'Matching sleep schedule: Early Bird'],
      'Liam',
    );
    expect(custom.length).toBeGreaterThanOrEqual(2);
    expect(custom.length).toBeLessThanOrEqual(3);
    expect(custom.some((prompt) => /Myer Residence Hall/i.test(prompt))).toBe(true);

    const fallback = buildChatIcebreakers([], 'Liam');
    expect(fallback).toHaveLength(2);
    expect(fallback.every((prompt) => prompt.includes('Liam'))).toBe(true);
  });
});
