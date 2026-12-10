import React from 'react';

const MOTION_ONLY_PROPS = new Set([
  'initial',
  'animate',
  'exit',
  'transition',
  'variants',
  'whileHover',
  'whileTap',
  'whileFocus',
  'whileDrag',
  'whileInView',
  'drag',
  'dragConstraints',
  'dragElastic',
  'dragMomentum',
  'dragSnapToOrigin',
  'dragDirectionLock',
  'custom',
  'onDrag',
  'onDragStart',
  'onDragEnd',
  'layout',
  'layoutId',
  'viewport',
]);

function sanitizeStyle(rawStyle: Record<string, unknown>): Record<string, string | number> {
  const cleanStyle: Record<string, string | number> = {};
  for (const [styleKey, styleVal] of Object.entries(rawStyle)) {
    if (typeof styleVal === 'string' || typeof styleVal === 'number') {
      cleanStyle[styleKey] = styleVal;
    }
  }
  return cleanStyle;
}

function stripMotionProps(props: Record<string, unknown>): Record<string, unknown> {
  const cleanProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (MOTION_ONLY_PROPS.has(key)) {
      continue;
    }
    if (key === 'style' && typeof value === 'object' && value !== null) {
      cleanProps[key] = sanitizeStyle(value as Record<string, unknown>);
      continue;
    }
    cleanProps[key] = value;
  }
  return cleanProps;
}

type MotionTagComponent = React.FC<Record<string, unknown> & { children?: React.ReactNode }>;

const cachedMotionTags = new Map<string, MotionTagComponent>();

function getMotionComponent(tag: string): MotionTagComponent {
  const existing = cachedMotionTags.get(tag);
  if (existing) {
    return existing;
  }

  const MockComponent: MotionTagComponent = ({ children, ...props }) => {
    return React.createElement(tag, stripMotionProps(props), children);
  };
  MockComponent.displayName = `MockMotion.${tag}`;
  cachedMotionTags.set(tag, MockComponent);
  return MockComponent;
}

export const motion = new Proxy<Record<string, MotionTagComponent>>(
  {},
  {
    get(_target, tag: string) {
      return getMotionComponent(tag);
    },
  },
);

export function AnimatePresence({
  children,
}: {
  children?: React.ReactNode;
  initial?: boolean;
  mode?: string;
  custom?: unknown;
}) {
  return React.createElement(React.Fragment, null, children);
}

export function MotionConfig({ children }: { children?: React.ReactNode }) {
  return React.createElement(React.Fragment, null, children);
}

export function useReducedMotion(): boolean {
  return false;
}

export interface MockMotionValue<T> {
  get: () => T;
  set: (value: T) => void;
  on: () => () => void;
}

export function useMotionValue<T>(initial: T): MockMotionValue<T> {
  return {
    get: () => initial,
    set: () => undefined,
    on: () => () => undefined,
  };
}

export function useTransform<T>(
  _source: unknown,
  _inputRange: readonly number[],
  outputRange: readonly T[],
): MockMotionValue<T> {
  const firstValue = outputRange[0] as T;
  return {
    get: () => firstValue,
    set: () => undefined,
    on: () => () => undefined,
  };
}
