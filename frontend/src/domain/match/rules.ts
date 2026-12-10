import { z } from 'zod';
import type { ChatAccessResult, MutualMatch } from './types';

export const chatMessageBodySchema = z
  .string()
  .trim()
  .min(1, 'Write a message before sending.')
  .max(1000, 'Messages cannot exceed 1000 characters.');

export function canOpenMatchChat(match: MutualMatch | null | undefined): ChatAccessResult {
  if (!match) {
    return { allowed: false, reason: 'NOT_FOUND' };
  }
  if (match.status === 'matched') {
    return { allowed: true };
  }
  if (match.status === 'pending') {
    return { allowed: false, reason: 'PENDING_MUTUAL_MATCH' };
  }
  return { allowed: false, reason: 'UNMATCHED' };
}

export function buildChatIcebreakers(
  sharedHighlights: readonly string[],
  peerFirstName: string,
): string[] {
  const fromHighlights = sharedHighlights.slice(0, 3).map((highlight) => {
    return `Hey ${peerFirstName}! I saw we matched on "${highlight}" — how are you feeling about next semester?`;
  });

  if (fromHighlights.length > 0) {
    return fromHighlights;
  }

  return [
    `Hey ${peerFirstName}! Excited to match on JayDorm — what are you studying at Etown?`,
    `Hi ${peerFirstName}! Any favorite spots on campus or in the Marketplace?`,
  ];
}
