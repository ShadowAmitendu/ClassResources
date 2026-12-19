import type { Transition } from "framer-motion";

/**
 * Shared motion tokens matching Emil Kowalski's animation curves:
 * - Strong ease-out for UI entrances/exits
 * - Crisp spring for layout indicators and icon state swaps
 * - Gentle overlay spring for floating bars
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const DURATION_FAST = 0.16;
export const DURATION_UI = 0.2;

export const SPRING_CRISP: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
};

export const SPRING_OVERLAY: Transition = {
  type: "spring",
  duration: 0.35,
  bounce: 0.15,
};
