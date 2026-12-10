import { calculateCompatibility, rankDiscoverCandidates } from '@/domain/compatibility';
import {
  canOpenMatchChat,
  chatMessageBodySchema,
  type ChatMessage,
  type MutualMatch,
  type SwipeDecision,
} from '@/domain/match';
import {
  etownEmailSchema,
  otpCodeSchema,
  toPublicStudentProfile,
  type StudentProfile,
} from '@/domain/student';
import {
  createInitialMockState,
  createNewStudentProfile,
  MOCK_OTP_CODE,
  MUTUAL_LIKE_PEER_IDS,
} from './mock-seed';
import {
  DEFAULT_MOCK_STORAGE_KEY,
  readMockState,
  resolveBrowserStorage,
  writeMockState,
  type MockStoreState,
} from './mock-storage';
import type {
  DiscoverFilters,
  JayDormRepositories,
  MatchMessagesResult,
  StudentProfilePatch,
  SubmitSwipeResult,
} from './types';

export interface CreateMockRepositoriesOptions {
  storage?: Storage | null;
  storageKey?: string;
}

function findStudentById(state: MockStoreState, studentId: string | null): StudentProfile | null {
  if (!studentId) {
    return null;
  }
  return Object.values(state.studentsByEmail).find((student) => student.id === studentId) ?? null;
}

function requireCurrentStudent(state: MockStoreState): StudentProfile {
  const current = findStudentById(state, state.currentStudentId);
  if (!current) {
    throw new Error('Authentication with an @etown.edu account is required.');
  }
  return current;
}

function isOwnedMatch(state: MockStoreState, matchId: string, studentId: string): boolean {
  const ownerId = state.matchOwnersById?.[matchId];
  return !ownerId || ownerId === studentId;
}

function matchesFilter(
  candidate: ReturnType<typeof rankDiscoverCandidates>[number],
  filters?: DiscoverFilters,
): boolean {
  if (!filters) {
    return true;
  }
  if (
    filters.residence &&
    filters.residence !== 'no-preference' &&
    !candidate.profile.habits.preferredResidences.includes(filters.residence)
  ) {
    return false;
  }
  if (
    typeof filters.minScore === 'number' &&
    candidate.compatibility.totalScore < filters.minScore
  ) {
    return false;
  }
  if (filters.year && candidate.profile.academicYear !== filters.year) {
    return false;
  }
  return true;
}

function buildMatchFromPeer(
  currentStudent: StudentProfile,
  peer: StudentProfile,
  status: 'matched' | 'pending',
): MutualMatch {
  const compatibility = calculateCompatibility(currentStudent, peer);
  const matchId =
    status === 'matched'
      ? `match-${currentStudent.id}-${peer.id}`
      : `pending-${currentStudent.id}-${peer.id}`;

  return {
    matchId,
    status,
    matchedAt: new Date().toISOString(),
    peer: toPublicStudentProfile(peer),
    compatibilityScore: compatibility.totalScore,
    sharedHighlights: compatibility.highlights,
    unreadCount: 0,
  };
}

export function createMockRepositories(
  options: CreateMockRepositoriesOptions = {},
): JayDormRepositories {
  const storage = resolveBrowserStorage(options.storage);
  const storageKey = options.storageKey ?? DEFAULT_MOCK_STORAGE_KEY;
  let state = readMockState(storage, storageKey, createInitialMockState);

  function commit(nextState: MockStoreState): void {
    state = nextState;
    writeMockState(storage, storageKey, state);
  }

  return {
    auth: {
      async requestOtp(rawEmail) {
        etownEmailSchema.parse(rawEmail);
        return { sent: true, expiresInSeconds: 300 };
      },

      async verifyOtp(rawEmail, rawCode) {
        const email = etownEmailSchema.parse(rawEmail);
        const code = otpCodeSchema.parse(rawCode);
        if (code !== MOCK_OTP_CODE) {
          throw new Error(
            'Invalid verification code. Please check your @etown.edu code and retry.',
          );
        }

        const existingStudent = state.studentsByEmail[email];
        const student = existingStudent ?? createNewStudentProfile(email);
        commit({
          ...state,
          currentStudentId: student.id,
          studentsByEmail: {
            ...state.studentsByEmail,
            [email]: student,
          },
        });

        return {
          sessionToken: `mock-token-${student.id}`,
          student,
        };
      },

      async logout() {
        commit({
          ...state,
          currentStudentId: null,
        });
      },
    },

    profile: {
      async getCurrentStudent() {
        return findStudentById(state, state.currentStudentId);
      },

      async updateCurrentStudent(patch: StudentProfilePatch) {
        const current = requireCurrentStudent(state);
        const updated: StudentProfile = {
          ...current,
          ...patch,
          habits: patch.habits ? { ...current.habits, ...patch.habits } : current.habits,
          weights: patch.weights ? { ...current.weights, ...patch.weights } : current.weights,
        };
        commit({
          ...state,
          studentsByEmail: {
            ...state.studentsByEmail,
            [current.email]: updated,
          },
        });
        return updated;
      },
    },

    discover: {
      async getCandidates(filters) {
        const current = requireCurrentStudent(state);
        const swipedMap = state.swipesByStudent[current.id] ?? {};
        const unswipedPeers = state.peers.filter((peer) => !(peer.id in swipedMap));
        return rankDiscoverCandidates(current, unswipedPeers).filter((candidate) =>
          matchesFilter(candidate, filters),
        );
      },

      async submitSwipe(
        targetStudentId: string,
        decision: SwipeDecision,
      ): Promise<SubmitSwipeResult> {
        const current = requireCurrentStudent(state);
        const peer = state.peers.find((item) => item.id === targetStudentId);
        if (!peer) {
          throw new Error('Selected student profile could not be found.');
        }

        const nextSwipes = {
          ...state.swipesByStudent,
          [current.id]: {
            ...(state.swipesByStudent[current.id] ?? {}),
            [targetStudentId]: decision,
          },
        };

        if (decision === 'pass') {
          commit({ ...state, swipesByStudent: nextSwipes });
          return { isMutualMatch: false };
        }

        const isMutualMatch = MUTUAL_LIKE_PEER_IDS.includes(peer.id);
        const match = buildMatchFromPeer(current, peer, isMutualMatch ? 'matched' : 'pending');
        commit({
          ...state,
          swipesByStudent: nextSwipes,
          matchesById: { ...state.matchesById, [match.matchId]: match },
          matchOwnersById: { ...(state.matchOwnersById ?? {}), [match.matchId]: current.id },
        });
        return isMutualMatch ? { isMutualMatch: true, match } : { isMutualMatch: false };
      },
    },

    matchChat: {
      async getMatches() {
        const current = requireCurrentStudent(state);
        return Object.values(state.matchesById)
          .filter(
            (match) => match.status === 'matched' && isOwnedMatch(state, match.matchId, current.id),
          )
          .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
      },

      async getMessages(matchId: string): Promise<MatchMessagesResult> {
        const current = requireCurrentStudent(state);
        const match = state.matchesById[matchId];
        if (!match || !isOwnedMatch(state, matchId, current.id)) {
          return { allowed: false, reason: 'NOT_FOUND' };
        }

        const access = canOpenMatchChat(match);
        if (!access.allowed) {
          return access;
        }
        return {
          allowed: true,
          match,
          messages: state.messagesByMatchId[matchId] ?? [],
        };
      },

      async sendMessage(matchId: string, rawBody: string): Promise<ChatMessage> {
        const current = requireCurrentStudent(state);
        const match = state.matchesById[matchId];
        if (
          !match ||
          !isOwnedMatch(state, matchId, current.id) ||
          !canOpenMatchChat(match).allowed
        ) {
          throw new Error('Messaging is available only after a mutual match.');
        }

        const body = chatMessageBodySchema.parse(rawBody);
        const message: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          matchId,
          senderId: current.id,
          body,
          createdAt: new Date().toISOString(),
        };

        const existingMessages = state.messagesByMatchId[matchId] ?? [];
        commit({
          ...state,
          messagesByMatchId: {
            ...state.messagesByMatchId,
            [matchId]: [...existingMessages, message],
          },
          matchesById: {
            ...state.matchesById,
            [matchId]: {
              ...match,
              lastMessagePreview: body,
              unreadCount: 0,
            },
          },
        });
        return message;
      },

      async unmatch(matchId: string) {
        const current = requireCurrentStudent(state);
        const match = state.matchesById[matchId];
        if (!match || !isOwnedMatch(state, matchId, current.id)) {
          return;
        }
        commit({
          ...state,
          matchesById: {
            ...state.matchesById,
            [matchId]: {
              ...match,
              status: 'unmatched',
            },
          },
        });
      },
    },
  };
}
