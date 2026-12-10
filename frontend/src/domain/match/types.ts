import type { PublicStudentProfile } from '@/domain/student';

export type MatchStatus = 'pending' | 'matched' | 'unmatched';
export type SwipeDecision = 'like' | 'pass';

export interface MutualMatch {
  matchId: string;
  status: MatchStatus;
  matchedAt: string;
  peer: PublicStudentProfile;
  compatibilityScore: number;
  sharedHighlights: string[];
  lastMessagePreview?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export type ChatAccessDeniedReason = 'NOT_FOUND' | 'PENDING_MUTUAL_MATCH' | 'UNMATCHED';

export type ChatAccessResult =
  { allowed: true } | { allowed: false; reason: ChatAccessDeniedReason };
