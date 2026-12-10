export type SwipeDirection = 'like' | 'pass';

export const SWIPE_THRESHOLDS = {
  distancePx: 115,
  velocityPx: 500,
} as const;

export const SPRING_CARD = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
} as const;

export const MATCH_POP = {
  initial: { opacity: 0, scale: 0.94, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: 8 },
  transition: { type: 'spring', stiffness: 340, damping: 26 },
} as const;

export function getSwipeDirection(offsetX: number, velocityX: number): SwipeDirection | null {
  if (offsetX >= SWIPE_THRESHOLDS.distancePx || velocityX >= SWIPE_THRESHOLDS.velocityPx) {
    return 'like';
  }
  if (offsetX <= -SWIPE_THRESHOLDS.distancePx || velocityX <= -SWIPE_THRESHOLDS.velocityPx) {
    return 'pass';
  }
  return null;
}

export function getStepTransition(direction: 'forward' | 'backward') {
  const enterOffset = direction === 'forward' ? 24 : -24;
  return {
    initial: { x: enterOffset, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: -enterOffset, opacity: 0 },
    transition: { duration: 0.22, ease: 'easeOut' },
  } as const;
}
