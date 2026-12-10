import { describe, expect, it } from 'vitest';
import {
  MATCH_POP,
  SPRING_CARD,
  SWIPE_THRESHOLDS,
  getStepTransition,
  getSwipeDirection,
} from '@/shared/motion';

const FORBIDDEN_LAYOUT_KEYS = new Set(['width', 'height', 'top', 'left', 'right', 'bottom']);

function collectKeys(obj: Record<string, unknown>): string[] {
  return Object.keys(obj);
}

describe('shared/motion: swipe thresholds, direction, and GPU-safe presets', () => {
  it('exposes exact swipe distance and velocity thresholds', () => {
    expect(SWIPE_THRESHOLDS).toEqual({
      distancePx: 115,
      velocityPx: 500,
    });
  });

  it('determines like, pass, or neutral swipe direction from offset and velocity', () => {
    expect(getSwipeDirection(120, 0)).toBe('like');
    expect(getSwipeDirection(20, 520)).toBe('like');
    expect(getSwipeDirection(-115, 0)).toBe('pass');
    expect(getSwipeDirection(-10, -500)).toBe('pass');
    expect(getSwipeDirection(40, 120)).toBeNull();
    expect(getSwipeDirection(-60, -100)).toBeNull();
  });

  it('uses GPU-only animation properties and directional step transitions', () => {
    expect(SPRING_CARD.type).toBe('spring');
    expect(SPRING_CARD.stiffness).toBe(320);
    expect(SPRING_CARD.damping).toBe(28);

    for (const state of [MATCH_POP.initial, MATCH_POP.animate, MATCH_POP.exit] as Record<
      string,
      unknown
    >[]) {
      for (const key of collectKeys(state)) {
        expect(FORBIDDEN_LAYOUT_KEYS.has(key)).toBe(false);
      }
    }

    const forward = getStepTransition('forward');
    const backward = getStepTransition('backward');

    expect(forward.initial.x).toBeGreaterThan(0);
    expect(forward.exit.x).toBeLessThan(0);
    expect(backward.initial.x).toBeLessThan(0);
    expect(backward.exit.x).toBeGreaterThan(0);
    expect(forward.animate.x).toBe(0);
    expect(forward.animate.opacity).toBe(1);
  });
});
