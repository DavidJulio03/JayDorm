import type { ChatAccessDeniedReason } from '@/domain/match';
import { getResidenceById, getResidenceLabel } from '@/domain/residence';
import type {
  AcademicYear,
  GuestsPolicy,
  NoiseLevel,
  PublicStudentProfile,
  SleepSchedule,
} from '@/domain/student';

const ACADEMIC_YEAR_LABELS: Record<AcademicYear, string> = {
  freshman: 'Freshman',
  sophomore: 'Sophomore',
  junior: 'Junior',
  senior: 'Senior',
  grad: 'Graduate',
};

export const SLEEP_LABELS: Record<SleepSchedule, string> = {
  'early-bird': 'Early Bird',
  balanced: 'Balanced Schedule',
  'night-owl': 'Night Owl',
};

export const NOISE_LABELS: Record<NoiseLevel, string> = {
  quiet: 'Quiet Study-Friendly',
  moderate: 'Moderate Background',
  social: 'Social & Lively',
};

export const GUESTS_LABELS: Record<GuestsPolicy, string> = {
  rarely: 'Rarely hosts guests',
  weekends: 'Weekend guests OK',
  anytime: 'Open to guests anytime',
};

export const LOCKED_STATE_COPY: Record<
  ChatAccessDeniedReason,
  { title: string; description: string }
> = {
  PENDING_MUTUAL_MATCH: {
    title: 'Chat Locked Until Mutual Match',
    description:
      'Messaging on JayDorm opens only after both verified @etown.edu students like each other. Once this student likes you back, you can chat right here.',
  },
  UNMATCHED: {
    title: 'Conversation Closed',
    description:
      'This match is no longer active, so messaging has been disabled for both students.',
  },
  NOT_FOUND: {
    title: 'Match Not Found',
    description:
      'This roommate conversation does not exist or is not linked to your verified @etown.edu account.',
  },
};

export function getPeerFirstName(fullName: string): string {
  const firstToken = fullName.trim().split(/\s+/)[0];
  return firstToken && firstToken.length > 0 ? firstToken : 'there';
}

export function formatMessageTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

export function formatPeerSummary(peer: PublicStudentProfile): string {
  return `${ACADEMIC_YEAR_LABELS[peer.academicYear]} · ${peer.major}`;
}

export function getPrimaryResidenceShortName(peer: PublicStudentProfile): string {
  const primaryId = peer.habits.preferredResidences[0] ?? 'no-preference';
  return getResidenceById(primaryId).shortName;
}

export function getAllResidenceNames(peer: PublicStudentProfile): string[] {
  return peer.habits.preferredResidences.map((id) => getResidenceLabel(id));
}
