import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COMPATIBILITY_WEIGHTS,
  compatibilityWeightsSchema,
  etownEmailSchema,
  livingHabitsSchema,
  normalizeEtownEmail,
  otpCodeSchema,
  studentProfileSchema,
  toPublicStudentProfile,
  type StudentProfile,
} from '@/domain/student';

const VALID_PROFILE: StudentProfile = {
  id: 'stu-1',
  email: 'maya.chen@etown.edu',
  emailVerified: true,
  fullName: 'Maya Chen',
  academicYear: 'junior',
  major: 'Computer Science',
  bio: 'Quiet mornings, tidy desk, love baking on weekends.',
  avatarUrl: '/avatars/maya.png',
  habits: {
    sleepSchedule: 'early-bird',
    lightAndAlarmSensitive: true,
    cleanliness: 4,
    noiseLevel: 'quiet',
    guestsPolicy: 'weekends',
    preferredResidences: ['myer', 'hackman'],
  },
  weights: DEFAULT_COMPATIBILITY_WEIGHTS,
  isPaused: false,
  onboardingCompleted: true,
};

describe('domain/student: @etown.edu validation and schemas', () => {
  it('normalizes and validates @etown.edu email addresses exclusively', () => {
    expect(normalizeEtownEmail('  Alex.BlueJay@ETOWN.EDU  ')).toBe('alex.bluejay@etown.edu');
    expect(etownEmailSchema.parse('  Alex.BlueJay@ETOWN.EDU  ')).toBe('alex.bluejay@etown.edu');

    for (const invalidEmail of [
      'student@gmail.com',
      'student@etown.com',
      'student@alumni.etown.edu',
      '@etown.edu',
      'alex jay@etown.edu',
      '',
    ]) {
      const result = etownEmailSchema.safeParse(invalidEmail);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toMatch(/@etown\.edu/i);
      }
    }
  });

  it('validates 6-digit OTP verification codes', () => {
    expect(otpCodeSchema.parse('123456')).toBe('123456');
    expect(() => otpCodeSchema.parse('12345')).toThrow();
    expect(() => otpCodeSchema.parse('1234567')).toThrow();
    expect(() => otpCodeSchema.parse('12ab56')).toThrow();
  });

  it('validates living habits boundaries cleanly', () => {
    expect(livingHabitsSchema.parse(VALID_PROFILE.habits)).toEqual(VALID_PROFILE.habits);

    expect(() => livingHabitsSchema.parse({ ...VALID_PROFILE.habits, cleanliness: 0 })).toThrow();
    expect(() => livingHabitsSchema.parse({ ...VALID_PROFILE.habits, cleanliness: 6 })).toThrow();
    expect(() => livingHabitsSchema.parse({ ...VALID_PROFILE.habits, cleanliness: 3.5 })).toThrow();
    expect(() =>
      livingHabitsSchema.parse({ ...VALID_PROFILE.habits, preferredResidences: [] }),
    ).toThrow();
    expect(() =>
      livingHabitsSchema.parse({
        ...VALID_PROFILE.habits,
        preferredResidences: ['myer', 'founders', 'brinser', 'ober'],
      }),
    ).toThrow();
  });

  it('exposes default compatibility weights summing to 1.0 and rejects negatives', () => {
    const sum =
      DEFAULT_COMPATIBILITY_WEIGHTS.sleep +
      DEFAULT_COMPATIBILITY_WEIGHTS.cleanliness +
      DEFAULT_COMPATIBILITY_WEIGHTS.noise +
      DEFAULT_COMPATIBILITY_WEIGHTS.residence;

    expect(sum).toBeCloseTo(1.0);
    expect(compatibilityWeightsSchema.parse(DEFAULT_COMPATIBILITY_WEIGHTS)).toEqual(
      DEFAULT_COMPATIBILITY_WEIGHTS,
    );
    expect(() =>
      compatibilityWeightsSchema.parse({ ...DEFAULT_COMPATIBILITY_WEIGHTS, sleep: -0.1 }),
    ).toThrow();
  });

  it('validates full student profiles and strips private fields in public view', () => {
    expect(studentProfileSchema.parse(VALID_PROFILE)).toEqual(VALID_PROFILE);

    const publicProfile = toPublicStudentProfile(VALID_PROFILE);
    expect('email' in publicProfile).toBe(false);
    expect('weights' in publicProfile).toBe(false);
    expect(publicProfile.fullName).toBe('Maya Chen');
    expect(publicProfile.habits.preferredResidences).toEqual(['myer', 'hackman']);
  });
});
