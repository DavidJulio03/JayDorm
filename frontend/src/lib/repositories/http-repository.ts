import type { DiscoverCandidate } from '@/domain/compatibility';
import type { ChatMessage, MutualMatch, SwipeDecision } from '@/domain/match';
import type { StudentProfile } from '@/domain/student';
import { ApiError, requestJson } from '@/lib/api/http-client';
import type {
  DiscoverFilters,
  JayDormRepositories,
  MatchMessagesResult,
  RequestOtpResult,
  StudentProfilePatch,
  SubmitSwipeResult,
  VerifyOtpResult,
} from './types';

export interface CreateHttpRepositoriesOptions {
  baseUrl?: string;
  getToken?: () => string | null;
  setToken?: (token: string | null) => void;
}

function buildDiscoverQuery(filters?: DiscoverFilters): string {
  if (!filters) {
    return '';
  }
  const params = new URLSearchParams();
  if (filters.residence) {
    params.set('residence', filters.residence);
  }
  if (typeof filters.minScore === 'number') {
    params.set('minScore', String(filters.minScore));
  }
  if (filters.year) {
    params.set('year', filters.year);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function createHttpRepositories(
  options: CreateHttpRepositoriesOptions = {},
): JayDormRepositories {
  let memoryToken: string | null = null;

  const readToken = () => options.getToken?.() ?? memoryToken;
  const writeToken = (nextToken: string | null) => {
    memoryToken = nextToken;
    options.setToken?.(nextToken);
  };

  return {
    auth: {
      requestOtp(rawEmail) {
        return requestJson<RequestOtpResult>('/auth/request-otp', {
          method: 'POST',
          body: { email: rawEmail },
          baseUrl: options.baseUrl,
        });
      },

      async verifyOtp(rawEmail, code) {
        const result = await requestJson<VerifyOtpResult>('/auth/verify-otp', {
          method: 'POST',
          body: { email: rawEmail, code },
          baseUrl: options.baseUrl,
        });
        writeToken(result.sessionToken);
        return result;
      },

      async logout() {
        try {
          await requestJson<{ ok: true }>('/auth/logout', {
            method: 'POST',
            token: readToken(),
            baseUrl: options.baseUrl,
          });
        } finally {
          writeToken(null);
        }
      },
    },

    profile: {
      async getCurrentStudent() {
        try {
          return await requestJson<StudentProfile>('/me', {
            method: 'GET',
            token: readToken(),
            baseUrl: options.baseUrl,
          });
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            return null;
          }
          throw error;
        }
      },

      updateCurrentStudent(patch: StudentProfilePatch) {
        return requestJson<StudentProfile>('/me', {
          method: 'PATCH',
          body: patch,
          token: readToken(),
          baseUrl: options.baseUrl,
        });
      },
    },

    discover: {
      async getCandidates(filters) {
        const response = await requestJson<{ candidates: DiscoverCandidate[] }>(
          `/discover${buildDiscoverQuery(filters)}`,
          {
            method: 'GET',
            token: readToken(),
            baseUrl: options.baseUrl,
          },
        );
        return response.candidates;
      },

      submitSwipe(targetStudentId: string, decision: SwipeDecision) {
        return requestJson<SubmitSwipeResult>('/swipes', {
          method: 'POST',
          body: { targetStudentId, decision },
          token: readToken(),
          baseUrl: options.baseUrl,
        });
      },
    },

    matchChat: {
      async getMatches() {
        const response = await requestJson<{ matches: MutualMatch[] }>('/matches', {
          method: 'GET',
          token: readToken(),
          baseUrl: options.baseUrl,
        });
        return response.matches;
      },

      async getMessages(matchId: string): Promise<MatchMessagesResult> {
        try {
          const response = await requestJson<{ match: MutualMatch; messages: ChatMessage[] }>(
            `/matches/${encodeURIComponent(matchId)}/messages`,
            {
              method: 'GET',
              token: readToken(),
              baseUrl: options.baseUrl,
            },
          );
          return { allowed: true, match: response.match, messages: response.messages };
        } catch (error) {
          if (error instanceof ApiError && error.status === 403) {
            return { allowed: false, reason: 'PENDING_MUTUAL_MATCH' };
          }
          if (error instanceof ApiError && error.status === 404) {
            return { allowed: false, reason: 'NOT_FOUND' };
          }
          throw error;
        }
      },

      sendMessage(matchId: string, body: string) {
        return requestJson<ChatMessage>(`/matches/${encodeURIComponent(matchId)}/messages`, {
          method: 'POST',
          body: { body },
          token: readToken(),
          baseUrl: options.baseUrl,
        });
      },

      async unmatch(matchId: string) {
        await requestJson<{ unmatched: true }>(`/matches/${encodeURIComponent(matchId)}`, {
          method: 'DELETE',
          token: readToken(),
          baseUrl: options.baseUrl,
        });
      },
    },
  };
}
