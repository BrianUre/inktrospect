import type { Variants } from "framer-motion";

/** How far, in pixels, a prompt slides when it is changed with the buttons or the keyboard. */
const PROMPT_SLIDE_DISTANCE = 48;

interface PromptSlideCustomInterface {
  /** 1 (next), -1 (previous) or 0 (no horizontal movement). */
  direction: number;
  /** How far the leaving prompt travels; a swipe passes the deck width so it leaves the screen. */
  exitDistance: number;
}

/** Horizontal slide for the prompt deck. The leaving prompt keeps moving the way it was going. */
const promptSlide: Variants = {
  enter: ({ direction }: PromptSlideCustomInterface) => ({
    x: direction * PROMPT_SLIDE_DISTANCE,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: ({ direction, exitDistance }: PromptSlideCustomInterface) => ({
    x: direction * -exitDistance,
    opacity: 0,
    transition: {
      duration: exitDistance > PROMPT_SLIDE_DISTANCE ? 0.25 : 0.15,
      ease: "easeIn",
    },
  }),
};

const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

const panelReveal: Variants = {
  hidden: { opacity: 0, y: -8, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.98,
    transition: { duration: 0.15, ease: "easeIn" },
  },
};

/** A list row arriving, leaving, or moving between lists. */
const listItem: Variants = {
  hidden: { opacity: 0, y: -4 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: "easeIn" } },
};

export { fade, listItem, PROMPT_SLIDE_DISTANCE, panelReveal, promptSlide };
export type { PromptSlideCustomInterface };
