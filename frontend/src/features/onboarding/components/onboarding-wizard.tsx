'use client';

import { useRef, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getStepTransition } from '@/shared/motion';
import { Button, Card, ProgressBar } from '@/shared/ui';
import { useOnboardingWizard } from '../hooks/use-onboarding-wizard';
import { StepAboutYou } from '../steps/step-about-you';
import { StepCleanliness } from '../steps/step-cleanliness';
import { StepNoiseGuests } from '../steps/step-noise-guests';
import { StepResidence } from '../steps/step-residence';
import { StepSleep } from '../steps/step-sleep';
import { StepWeights } from '../steps/step-weights';
import type { OnboardingDraft, OnboardingStepIndex, StepValidationErrors } from '../types';

export interface OnboardingWizardProps {
  onCompleted?: () => void;
}

function renderStepContent(options: {
  step: OnboardingStepIndex;
  draft: OnboardingDraft;
  errors: StepValidationErrors;
  onChange: (updater: (prev: OnboardingDraft) => OnboardingDraft) => void;
}) {
  const { step, draft, errors, onChange } = options;

  switch (step) {
    case 0:
      return <StepAboutYou draft={draft} errors={errors} onChange={onChange} />;
    case 1:
      return <StepSleep draft={draft} onChange={onChange} />;
    case 2:
      return <StepCleanliness draft={draft} onChange={onChange} />;
    case 3:
      return <StepNoiseGuests draft={draft} onChange={onChange} />;
    case 4:
      return <StepResidence draft={draft} errors={errors} onChange={onChange} />;
    case 5:
      return <StepWeights draft={draft} errors={errors} onChange={onChange} />;
  }
}

export function OnboardingWizard({ onCompleted }: OnboardingWizardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const {
    step,
    totalSteps,
    currentStepMeta,
    direction,
    draft,
    errors,
    submitError,
    isSaving,
    updateDraft,
    goNext,
    goBack,
    finishWizard,
  } = useOnboardingWizard({ onCompleted });

  const isLastStep = step === totalSteps - 1;
  const stepTransition = getStepTransition(direction);

  function focusStepHeading() {
    requestAnimationFrame(() => {
      headingRef.current?.focus();
    });
  }

  function handleBackClick() {
    goBack();
    focusStepHeading();
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLastStep) {
      void finishWizard();
      return;
    }
    if (goNext()) {
      focusStepHeading();
    }
  }

  return (
    <Card as="section" className="space-y-6 p-6 sm:p-8">
      <ProgressBar value={step + 1} max={totalSteps} label={`Step ${step + 1} of ${totalSteps}`} />

      <form noValidate onSubmit={handleFormSubmit} className="space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={stepTransition.initial}
            animate={stepTransition.animate}
            exit={stepTransition.exit}
            transition={stepTransition.transition}
            className="space-y-5"
          >
            <div className="space-y-1">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-etown-navy text-2xl font-bold outline-none"
              >
                {currentStepMeta.title}
              </h2>
              <p className="text-ink-muted text-sm leading-relaxed">{currentStepMeta.subtitle}</p>
            </div>

            {renderStepContent({
              step,
              draft,
              errors,
              onChange: updateDraft,
            })}
          </motion.div>
        </AnimatePresence>

        {submitError ? (
          <p role="alert" className="text-etown-red text-sm font-medium">
            {submitError}
          </p>
        ) : null}

        <div className="border-etown-gray/50 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <Button
            type="button"
            variant="secondary"
            disabled={step === 0 || isSaving}
            onClick={handleBackClick}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>

          {isLastStep ? (
            <Button type="submit" variant="match" size="lg" isLoading={isSaving}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Finish &amp; Find Roommates
            </Button>
          ) : (
            <Button type="submit" size="lg">
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
