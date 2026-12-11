'use client';

import type { FormEvent } from 'react';
import { ArrowLeft, MailCheck, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { env } from '@/lib/env';
import { getStepTransition } from '@/shared/motion';
import { Badge, Button, Card, Input } from '@/shared/ui';
import { useEtownAuth } from '../hooks/use-etown-auth';
import type { EtownLoginFormProps } from '../types';

export function EtownLoginForm({ onAuthenticated }: EtownLoginFormProps) {
  const {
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
  } = useEtownAuth({ onAuthenticated });

  function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitEmail();
  }

  function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitOtp();
  }

  const emailTransition = getStepTransition('backward');
  const otpTransition = getStepTransition('forward');

  return (
    <Card as="section" className="mx-auto w-full max-w-md space-y-5 p-6 sm:p-7">
      <div className="space-y-2">
        <Badge variant="verified" />
        <h2 className="font-display text-etown-navy text-2xl font-bold">
          {step === 'email' ? 'Verify your @etown.edu email' : 'Check your campus inbox'}
        </h2>
        <p className="text-ink-muted text-sm leading-relaxed">
          {step === 'email'
            ? 'JayDorm is exclusively for verified Elizabethtown College students.'
            : 'Enter the 6-digit verification code we sent to confirm your Blue Jay account.'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'email' ? (
          <motion.form
            key="email-step"
            noValidate
            onSubmit={handleEmailSubmit}
            initial={emailTransition.initial}
            animate={emailTransition.animate}
            exit={emailTransition.exit}
            transition={emailTransition.transition}
            className="space-y-4"
          >
            <Input
              label="Elizabethtown Email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@etown.edu"
              hint="Only @etown.edu student addresses are eligible."
              error={emailError}
              value={emailInput}
              onChange={(event) => setEmailInput(event.target.value)}
            />

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              Send Verification Code
            </Button>
          </motion.form>
        ) : (
          <motion.form
            key="otp-step"
            noValidate
            onSubmit={handleOtpSubmit}
            initial={otpTransition.initial}
            animate={otpTransition.animate}
            exit={otpTransition.exit}
            transition={otpTransition.transition}
            className="space-y-4"
          >
            <div className="glass-surface border-jay-sky/35 bg-jay-sky/10 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm">
              <MailCheck className="text-jay-sky h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-ink-muted text-xs">Sending verification to</p>
                <p className="text-etown-navy truncate font-semibold">{verifiedTargetEmail}</p>
              </div>
            </div>

            {statusNotice ? (
              <p
                role="status"
                aria-live="polite"
                className="border-match-high/40 bg-match-high/15 text-etown-navy rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              >
                {statusNotice}
              </p>
            ) : null}

            <Input
              label="6-digit verification code"
              type="text"
              inputMode="numeric"
              name="otp"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="123456"
              hint={
                env.NEXT_PUBLIC_API_MODE === 'mock'
                  ? 'Demo mode active: enter 123456 to verify your @etown.edu account.'
                  : 'Code expires in 5 minutes.'
              }
              error={otpError}
              value={otpInput}
              onChange={(event) => setOtpInput(event.target.value)}
            />

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              Verify &amp; Sign In
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={editEmail}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Use another email
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSubmitting}
                onClick={() => void resendOtp()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Resend code
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </Card>
  );
}
