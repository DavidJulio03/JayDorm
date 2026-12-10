import type { DiscoverCandidate } from '@/domain/compatibility';
import type {
  ChatAccessDeniedReason,
  ChatMessage,
  MutualMatch,
  SwipeDecision,
} from '@/domain/match';
import type { ResidenceId } from '@/domain/residence';
import type { AcademicYear, StudentProfile } from '@/domain/student';

export interface RequestOtpResult {
  sent: true;
  expiresInSeconds: number;
}

export interface VerifyOtpResult {
  sessionToken: string;
  student: StudentProfile;
}

export interface DiscoverFilters {
  residence?: ResidenceId;
  minScore?: number;
  year?: AcademicYear;
}

export interface SubmitSwipeResult {
  isMutualMatch: boolean;
  match?: MutualMatch;
}

export type MatchMessagesResult =
  | {
      allowed: true;
      match: MutualMatch;
      messages: ChatMessage[];
    }
  | {
      allowed: false;
      reason: ChatAccessDeniedReason;
    };

export type StudentProfilePatch = Partial<Omit<StudentProfile, 'id' | 'email' | 'emailVerified'>>;

export interface AuthRepository {
  requestOtp(rawEmail: string): Promise<RequestOtpResult>;
  verifyOtp(rawEmail: string, code: string): Promise<VerifyOtpResult>;
  logout(): Promise<void>;
}

export interface ProfileRepository {
  getCurrentStudent(): Promise<StudentProfile | null>;
  updateCurrentStudent(patch: StudentProfilePatch): Promise<StudentProfile>;
}

export interface DiscoverRepository {
  getCandidates(filters?: DiscoverFilters): Promise<DiscoverCandidate[]>;
  submitSwipe(targetStudentId: string, decision: SwipeDecision): Promise<SubmitSwipeResult>;
}

export interface MatchChatRepository {
  getMatches(): Promise<MutualMatch[]>;
  getMessages(matchId: string): Promise<MatchMessagesResult>;
  sendMessage(matchId: string, body: string): Promise<ChatMessage>;
  unmatch(matchId: string): Promise<void>;
}

export interface JayDormRepositories {
  auth: AuthRepository;
  profile: ProfileRepository;
  discover: DiscoverRepository;
  matchChat: MatchChatRepository;
}
