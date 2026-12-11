import type { ChatMessage, MutualMatch } from '@/domain/match';
import {
  DEFAULT_COMPATIBILITY_WEIGHTS,
  toPublicStudentProfile,
  type EtownEmail,
  type StudentProfile,
} from '@/domain/student';
import type { MockStoreState } from './mock-storage';

export const MOCK_OTP_CODE = '123456';
export const RETURNING_STUDENT_EMAIL: EtownEmail = 'maya.bluejay@etown.edu';
export const MUTUAL_LIKE_PEER_IDS: readonly string[] = ['peer-elena-myer', 'peer-noah-founders'];

export const RETURNING_STUDENT_PROFILE: StudentProfile = {
  id: 'student-maya-patel',
  email: RETURNING_STUDENT_EMAIL,
  emailVerified: true,
  fullName: 'Maya Patel',
  academicYear: 'sophomore',
  major: 'Computer Science',
  bio: 'Pre-med minor who loves morning coffee at the Jay Lounge, quiet weekday nights, and organized shared desks.',
  avatarUrl: '/avatars/maya.png',
  habits: {
    sleepSchedule: 'early-bird',
    lightAndAlarmSensitive: true,
    cleanliness: 4,
    noiseLevel: 'quiet',
    guestsPolicy: 'weekends',
    preferredResidences: ['myer', 'founders'],
  },
  weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
  isPaused: false,
  onboardingCompleted: true,
};

export const MOCK_PEERS: readonly StudentProfile[] = [
  {
    id: 'peer-elena-myer',
    email: 'elena.rodriguez@etown.edu',
    emailVerified: true,
    fullName: 'Elena Rodriguez',
    academicYear: 'sophomore',
    major: 'Occupational Therapy',
    bio: 'Early riser, organized study space, and looking forward to overlooking The Dell in Myer Hall.',
    avatarUrl: '/avatars/elena.png',
    habits: {
      sleepSchedule: 'early-bird',
      lightAndAlarmSensitive: true,
      cleanliness: 5,
      noiseLevel: 'quiet',
      guestsPolicy: 'weekends',
      preferredResidences: ['myer', 'founders'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-noah-founders',
    email: 'noah.bennett@etown.edu',
    emailVerified: true,
    fullName: 'Noah Bennett',
    academicYear: 'freshman',
    major: 'Mechanical Engineering',
    bio: 'Balanced weekday schedule, tidy kitchen habits, and enjoys campus robotics club meetings.',
    avatarUrl: '/avatars/noah.png',
    habits: {
      sleepSchedule: 'balanced',
      lightAndAlarmSensitive: false,
      cleanliness: 4,
      noiseLevel: 'moderate',
      guestsPolicy: 'weekends',
      preferredResidences: ['founders', 'myer'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-chloe-schlosser',
    email: 'chloe.miller@etown.edu',
    emailVerified: true,
    fullName: 'Chloe Miller',
    academicYear: 'sophomore',
    major: 'Biology',
    bio: 'Honors student who keeps snacks stocked, loves calm playlists while studying, and values communication.',
    avatarUrl: '/avatars/chloe.png',
    habits: {
      sleepSchedule: 'early-bird',
      lightAndAlarmSensitive: false,
      cleanliness: 4,
      noiseLevel: 'quiet',
      guestsPolicy: 'rarely',
      preferredResidences: ['schlosser', 'myer'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-liam-hackman',
    email: 'liam.okafor@etown.edu',
    emailVerified: true,
    fullName: 'Liam Okafor',
    academicYear: 'senior',
    major: 'Finance',
    bio: 'Upperclassman aiming for Vera Hackman Apartments, loves meal prepping on Sundays and late gym sessions.',
    avatarUrl: '/avatars/liam.png',
    habits: {
      sleepSchedule: 'night-owl',
      lightAndAlarmSensitive: false,
      cleanliness: 3,
      noiseLevel: 'social',
      guestsPolicy: 'anytime',
      preferredResidences: ['hackman', 'quads'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-sofia-quads',
    email: 'sofia.chen@etown.edu',
    emailVerified: true,
    fullName: 'Sofia Chen',
    academicYear: 'junior',
    major: 'Data Science',
    bio: 'Prefer The Quads for cooking with friends on Saturdays while keeping weeknights calm for coursework.',
    avatarUrl: '/avatars/sofia.png',
    habits: {
      sleepSchedule: 'balanced',
      lightAndAlarmSensitive: true,
      cleanliness: 4,
      noiseLevel: 'moderate',
      guestsPolicy: 'weekends',
      preferredResidences: ['quads', 'hackman'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-ethan-brinser',
    email: 'ethan.ward@etown.edu',
    emailVerified: true,
    fullName: 'Ethan Ward',
    academicYear: 'freshman',
    major: 'Communications',
    bio: 'Campus radio DJ looking for an easygoing Brinser suite where everyone communicates openly.',
    avatarUrl: '/avatars/ethan.png',
    habits: {
      sleepSchedule: 'night-owl',
      lightAndAlarmSensitive: false,
      cleanliness: 2,
      noiseLevel: 'social',
      guestsPolicy: 'weekends',
      preferredResidences: ['brinser', 'no-preference'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: true,
  },
  {
    id: 'peer-paused-ober',
    email: 'jordan.paused@etown.edu',
    emailVerified: true,
    fullName: 'Jordan Paused',
    academicYear: 'junior',
    major: 'Psychology',
    bio: 'Already finalized my Ober Hall room assignment for next semester.',
    habits: {
      sleepSchedule: 'early-bird',
      lightAndAlarmSensitive: true,
      cleanliness: 5,
      noiseLevel: 'quiet',
      guestsPolicy: 'rarely',
      preferredResidences: ['ober'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: true,
    onboardingCompleted: true,
  },
];

export function createNewStudentProfile(email: EtownEmail): StudentProfile {
  const localPart = email.split('@')[0] ?? 'student';
  const slug = localPart.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';

  return {
    id: `student-${slug}`,
    email,
    emailVerified: true,
    fullName: '',
    academicYear: 'freshman',
    major: '',
    bio: '',
    habits: {
      sleepSchedule: 'balanced',
      lightAndAlarmSensitive: false,
      cleanliness: 3,
      noiseLevel: 'moderate',
      guestsPolicy: 'weekends',
      preferredResidences: ['no-preference'],
    },
    weights: { ...DEFAULT_COMPATIBILITY_WEIGHTS },
    isPaused: false,
    onboardingCompleted: false,
  };
}

export function createInitialMockState(): MockStoreState {
  const chloePeer = MOCK_PEERS.find((peer) => peer.id === 'peer-chloe-schlosser')!;
  const ethanPeer = MOCK_PEERS.find((peer) => peer.id === 'peer-ethan-brinser')!;

  const chloeMatch: MutualMatch = {
    matchId: 'match-seed-chloe',
    status: 'matched',
    matchedAt: '2026-12-08T15:00:00.000Z',
    peer: toPublicStudentProfile(chloePeer),
    compatibilityScore: 89,
    sharedHighlights: [
      'Both follow an early-bird schedule',
      'Cleanliness levels closely match (4/5 vs 4/5)',
      'Both prefer quiet study-friendly hours',
    ],
    lastMessagePreview: 'Are you looking at quiet floors in Schlosser or Myer?',
    unreadCount: 1,
  };

  const pendingMatch: MutualMatch = {
    matchId: 'match-seed-pending',
    status: 'pending',
    matchedAt: '2026-12-09T18:00:00.000Z',
    peer: toPublicStudentProfile(ethanPeer),
    compatibilityScore: 52,
    sharedHighlights: [],
    unreadCount: 0,
  };

  const seedMessages: ChatMessage[] = [
    {
      id: 'msg-seed-1',
      matchId: 'match-seed-chloe',
      senderId: chloePeer.id,
      body: 'Hey Maya! Excited we matched on JayDorm.',
      createdAt: '2026-12-08T15:02:00.000Z',
    },
    {
      id: 'msg-seed-2',
      matchId: 'match-seed-chloe',
      senderId: chloePeer.id,
      body: 'Are you looking at quiet floors in Schlosser or Myer?',
      createdAt: '2026-12-08T15:03:00.000Z',
    },
  ];

  return {
    currentStudentId: null,
    studentsByEmail: {
      [RETURNING_STUDENT_EMAIL]: RETURNING_STUDENT_PROFILE,
    },
    peers: [...MOCK_PEERS],
    swipesByStudent: {
      [RETURNING_STUDENT_PROFILE.id]: {
        'peer-chloe-schlosser': 'like',
      },
    },
    matchesById: {
      [chloeMatch.matchId]: chloeMatch,
      [pendingMatch.matchId]: pendingMatch,
    },
    matchOwnersById: {
      [chloeMatch.matchId]: RETURNING_STUDENT_PROFILE.id,
      [pendingMatch.matchId]: RETURNING_STUDENT_PROFILE.id,
    },
    messagesByMatchId: {
      [chloeMatch.matchId]: seedMessages,
    },
  };
}
