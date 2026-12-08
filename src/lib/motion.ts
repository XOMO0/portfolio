import type { Transition, Variants } from "framer-motion";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.2,
  base: 0.4,
  slow: 0.7,
} as const;

export const TRANSITION_FAST: Transition = {
  duration: DURATION.fast,
  ease: EASE_OUT,
};

export const TRANSITION_BASE: Transition = {
  duration: DURATION.base,
  ease: EASE_OUT,
};

export const TRANSITION_SLOW: Transition = {
  duration: DURATION.slow,
  ease: EASE_OUT,
};

export const VIEWPORT_ONCE = {
  once: true,
  margin: "0px 0px -48px 0px",
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_BASE,
  },
};

export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: TRANSITION_BASE,
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_BASE,
  },
};

export const maskLineVariants: Variants = {
  hidden: { y: "105%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: TRANSITION_SLOW,
  },
};

export const lineDrawVariants: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: TRANSITION_SLOW,
  },
};

export function getReducedMotionTransition(reduce: boolean | null, transition: Transition = TRANSITION_BASE): Transition {
  return reduce ? { duration: 0.01 } : transition;
}

