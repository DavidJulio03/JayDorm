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
  'onDrag',
  'onDragStart',
  'onDragEnd',
  'layout',
  'layoutId',
  'viewport',
]);

function stripMotionProps(props: Record<string, unknown>): Record<string, unknown> {
  const cleanProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!MOTION_ONLY_PROPS.has(key)) {
      cleanProps[key] = value;
    }
  }
  return cleanProps;
}

type MotionTagComponent = React.FC<Record<string, unknown> & { children?: React.ReactNode }>;

export const motion = new Proxy<Record<string, MotionTagComponent>>(
  {},
  {
    get(_target, tag: string) {
      const MockComponent: MotionTagComponent = ({ children, ...props }) => {
        return React.createElement(tag, stripMotionProps(props), children);
      };
      MockComponent.displayName = `MockMotion.${tag}`;
      return MockComponent;
    },
  },
);

export function AnimatePresence({ children }: { children?: React.ReactNode }) {
  return React.createElement(React.Fragment, null, children);
}

export function MotionConfig({ children }: { children?: React.ReactNode }) {
  return React.createElement(React.Fragment, null, children);
}

export function useReducedMotion(): boolean {
  return false;
}
