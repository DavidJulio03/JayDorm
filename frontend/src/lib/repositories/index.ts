import { env } from '@/lib/env';
import { createHttpRepositories } from './http-repository';
import { createMockRepositories } from './mock-repository';
import type { JayDormRepositories } from './types';

export { createHttpRepositories } from './http-repository';
export { createMockRepositories, type CreateMockRepositoriesOptions } from './mock-repository';
export {
  MOCK_OTP_CODE,
  MOCK_PEERS,
  MUTUAL_LIKE_PEER_IDS,
  RETURNING_STUDENT_EMAIL,
  RETURNING_STUDENT_PROFILE,
} from './mock-seed';
export type {
  AuthRepository,
  DiscoverFilters,
  DiscoverRepository,
  JayDormRepositories,
  MatchChatRepository,
  MatchMessagesResult,
  ProfileRepository,
  RequestOtpResult,
  StudentProfilePatch,
  SubmitSwipeResult,
  VerifyOtpResult,
} from './types';

let cachedRepositories: JayDormRepositories | null = null;

export function getRepositories(): JayDormRepositories {
  if (!cachedRepositories) {
    cachedRepositories =
      env.NEXT_PUBLIC_API_MODE === 'api' ? createHttpRepositories() : createMockRepositories();
  }
  return cachedRepositories;
}
