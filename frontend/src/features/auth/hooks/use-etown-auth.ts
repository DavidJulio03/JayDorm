'use client';

import { useState } from 'react';
import { etownEmailSchema, otpCodeSchema, type StudentProfile } from '@/domain/student';
import { useSession } from '@/lib/session';
import type { AuthStep } from '../types';

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export interface UseEtownAuthOptions {
  onAuthenticated?: (student: StudentProfile) => void;
}

export function useEtownAuth(options: UseEtownAuthOptions = {}) {
  const { repositories, setAuthenticatedStudent } = useSession();

  const [step, setStep] = useState<AuthStep>('email');
  const [emailInput, setEmailInput] = useState('');
  const [verifiedTargetEmail, setVerifiedTargetEmail] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [otpError, setOtpError] = useState<string | undefined>();
  const [statusNotice, setStatusNotice] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitEmail() {
    const parsed = etownEmailSchema.safeParse(emailInput);
    if (!parsed.success) {
      setEmailError(
        parsed.error.issues[0]?.message ?? 'Please enter a valid @etown.edu email address.',
      );
      return;
    }

    setEmailError(undefined);
    setOtpError(undefined);
    setStatusNotice(undefined);
    setIsSubmitting(true);

    try {
      await repositories.auth.requestOtp(parsed.data);
      setEmailInput(parsed.data);
      setVerifiedTargetEmail(parsed.data);
      setOtpInput('');
      setStep('awaiting-otp');
      setStatusNotice(`Verification code sent to ${parsed.data}.`);
    } catch (error) {
      setEmailError(extractErrorMessage(error, 'Could not send verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitOtp() {
    const parsedCode = otpCodeSchema.safeParse(otpInput);
    if (!parsedCode.success) {
      setOtpError(parsedCode.error.issues[0]?.message ?? 'Enter your 6-digit verification code.');
      return;
    }

    setOtpError(undefined);
    setIsSubmitting(true);

    try {
      const result = await repositories.auth.verifyOtp(verifiedTargetEmail, parsedCode.data);
      setAuthenticatedStudent(result.student);
      options.onAuthenticated?.(result.student);
    } catch (error) {
      setOtpError(extractErrorMessage(error, 'Invalid verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendOtp() {
    if (!verifiedTargetEmail) {
      return;
    }
    setOtpError(undefined);
    setIsSubmitting(true);

    try {
      await repositories.auth.requestOtp(verifiedTargetEmail);
      setStatusNotice(`A new verification code was sent to ${verifiedTargetEmail}.`);
    } catch (error) {
      setOtpError(extractErrorMessage(error, 'Could not resend verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function editEmail() {
    setOtpError(undefined);
    setStatusNotice(undefined);
    setStep('email');
  }

  return {
    step,
    emailInput,
    setEmailInput,
    verifiedTargetEmail,
    otpInput,
    setOtpInput,
    emailError,
    otpError,
    statusNotice,
    isSubmitting,
    submitEmail,
    submitOtp,
    resendOtp,
    editEmail,
  };
}
