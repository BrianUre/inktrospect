import type { Variants } from "framer-motion";

/** Horizontal slide for the prompt deck; `direction` is 1 (next) or -1 (previous). */
const promptSlide: Variants = {
  enter: (direction: number) => ({ x: direction * 48, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: (direction: number) => ({
    x: direction * -48,
    opacity: 0,
    transition: { duration: 0.15, ease: "easeIn" },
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

export { fade, panelReveal, promptSlide };
