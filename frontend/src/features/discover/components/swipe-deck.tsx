'use client';

import { Heart, Info, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
  type Variants,
} from 'motion/react';
import type { DiscoverCandidate } from '@/domain/compatibility';
import type { SwipeDecision } from '@/domain/match';
import { getSwipeDirection, SPRING_CARD } from '@/shared/motion';
import { Avatar, Badge, Button, Card } from '@/shared/ui';
import { ACADEMIC_YEAR_LABELS } from '../utils/habit-labels';
import { CandidateCard } from './candidate-card';

export interface SwipeDeckProps {
  candidate: DiscoverCandidate;
  nextCandidate: DiscoverCandidate | null;
  lastSwipeDirection: SwipeDecision | null;
  isSubmitting: boolean;
  actionError: string | null;
  onPass: () => void;
  onLike: () => void;
  onOpenDetails: () => void;
}

interface DraggableCardStageProps {
  candidate: DiscoverCandidate;
  lastSwipeDirection: SwipeDecision | null;
  shouldReduceMotion: boolean;
  isSubmitting: boolean;
  onPass: () => void;
  onLike: () => void;
  onOpenDetails: () => void;
}

const CARD_VARIANTS: Variants = {
  center: { x: 0, rotate: 0, opacity: 1 },
  exit: (direction: SwipeDecision | null) => ({
    x: direction === 'pass' ? -280 : 280,
    rotate: direction === 'pass' ? -12 : 12,
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeOut' },
  }),
};

const REDUCED_CARD_VARIANTS: Variants = {
  center: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

function DraggableCardStage({
  candidate,
  lastSwipeDirection,
  shouldReduceMotion,
  isSubmitting,
  onPass,
  onLike,
  onOpenDetails,
}: DraggableCardStageProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const likeStampOpacity = useTransform(x, [25, 115], [0, 1]);
  const passStampOpacity = useTransform(x, [-115, -25], [1, 0]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (isSubmitting) {
      return;
    }
    const direction = getSwipeDirection(info.offset.x, info.velocity.x);
    if (direction === 'like') {
      onLike();
    } else if (direction === 'pass') {
      onPass();
    }
  }

  const canDrag = !shouldReduceMotion && !isSubmitting;

  return (
    <motion.div
      drag={canDrag ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      dragSnapToOrigin
      onDragEnd={handleDragEnd}
      custom={lastSwipeDirection}
      variants={shouldReduceMotion ? REDUCED_CARD_VARIANTS : CARD_VARIANTS}
      initial={false}
      animate="center"
      exit="exit"
      transition={SPRING_CARD}
      style={shouldReduceMotion ? undefined : { x, rotate }}
      className="relative z-10 cursor-grab active:cursor-grabbing"
    >
      <motion.div
        aria-hidden="true"
        style={{ opacity: likeStampOpacity }}
        className="border-match-high bg-surface text-match-high pointer-events-none absolute top-5 left-5 z-20 rounded-xl border-2 px-3 py-1 text-xs font-extrabold tracking-widest uppercase shadow-xs"
      >
        MATCH
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={{ opacity: passStampOpacity }}
        className="border-etown-red bg-surface text-etown-red pointer-events-none absolute top-5 right-5 z-20 rounded-xl border-2 px-3 py-1 text-xs font-extrabold tracking-widest uppercase shadow-xs"
      >
        PASS
      </motion.div>

      <CandidateCard candidate={candidate} onOpenDetails={onOpenDetails} />
    </motion.div>
  );
}

export function SwipeDeck({
  candidate,
  nextCandidate,
  lastSwipeDirection,
  isSubmitting,
  actionError,
  onPass,
  onLike,
  onOpenDetails,
}: SwipeDeckProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <div className="space-y-4">
      <div className="relative">
        {nextCandidate ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 -bottom-2.5 z-0 translate-y-1 opacity-100"
          >
            <Card className="border-etown-gray/70 bg-canvas p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Avatar name={nextCandidate.profile.fullName} size="sm" />
                  <div>
                    <p className="text-etown-navy text-xs font-bold">
                      {nextCandidate.profile.fullName}
                    </p>
                    <p className="text-ink-muted text-[11px]">
                      Up next · {ACADEMIC_YEAR_LABELS[nextCandidate.profile.academicYear]}
                    </p>
                  </div>
                </div>
                <Badge variant="compatibility" score={nextCandidate.compatibility.totalScore} />
              </div>
            </Card>
          </div>
        ) : null}

        <AnimatePresence initial={false} custom={lastSwipeDirection} mode="popLayout">
          <DraggableCardStage
            key={candidate.profile.id}
            candidate={candidate}
            lastSwipeDirection={lastSwipeDirection}
            shouldReduceMotion={shouldReduceMotion}
            isSubmitting={isSubmitting}
            onPass={onPass}
            onLike={onLike}
            onOpenDetails={onOpenDetails}
          />
        </AnimatePresence>
      </div>

      {actionError ? (
        <p role="alert" className="text-etown-red text-center text-sm font-medium">
          {actionError}
        </p>
      ) : null}

      <div className="flex items-center justify-center gap-3 pt-1">
        <Button
          variant="secondary"
          size="lg"
          onClick={onPass}
          disabled={isSubmitting}
          className="border-etown-red/40 text-etown-navy hover:bg-etown-red/5 flex-1 sm:flex-initial"
        >
          <X className="text-etown-red h-4 w-4" aria-hidden="true" />
          Pass
        </Button>

        <Button
          variant="secondary"
          size="lg"
          onClick={onOpenDetails}
          disabled={isSubmitting}
          className="flex-1 sm:flex-initial"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          Details
        </Button>

        <Button
          variant="match"
          size="lg"
          onClick={onLike}
          isLoading={isSubmitting}
          className="flex-1 sm:flex-initial"
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          Like
        </Button>
      </div>

      <p className="text-ink-muted hidden text-center text-xs md:block">
        Keyboard shortcuts: ← Pass · ↑ Details · → Like
      </p>
    </div>
  );
}
