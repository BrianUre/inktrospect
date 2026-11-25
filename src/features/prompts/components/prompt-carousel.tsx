"use client";

import {
  AnimatePresence,
  motion,
  type PanInfo,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, PenLine } from "lucide-react";
import Link from "next/link";
import { type ReactElement, type ReactNode, useEffect, useRef } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  fade,
  PROMPT_SLIDE_DISTANCE,
  promptSlide,
  type PromptSlideCustomInterface,
} from "@/lib/animations/variants";
import { cn } from "@/utils/cn";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import type { PromptFiltersInterface, PromptInterface } from "../types/prompt";
import { getCategoryTheme } from "../utils/category-theme";
import { newEntryHref } from "../utils/new-entry-href";
import { getUiCopy } from "../utils/ui-copy";
import { PromptFilterMenu } from "./prompt-filter-menu";

/** Horizontal drag distance, in pixels, that counts as a swipe. */
const SWIPE_DISTANCE = 80;

interface PromptCarouselProps {
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
  currentPrompt: PromptInterface | null;
  /** Position of `currentPrompt` in the deck; a new position slides a new card in. */
  index: number;
  isFirst: boolean;
  isLast: boolean;
  slide: PromptSlideCustomInterface;
  onStep: (step: 1 | -1, exitDistance?: number) => void;
  emptyTitle: string;
  emptyHint: string;
  /** The card for `currentPrompt`; not rendered while the deck is empty. */
  children: ReactNode;
  /** Shown under the deck, and under the empty state: the collection's own actions. */
  footer?: ReactNode;
}

/**
 * The one way prompts are read, whichever collection they come from: one card at a time,
 * swiped or stepped through, over a gradient in the current category's colour.
 */
function PromptCarousel({
  filters,
  filterOptions,
  currentPrompt,
  index,
  isFirst,
  isLast,
  slide,
  onStep,
  emptyTitle,
  emptyHint,
  children,
  footer,
}: PromptCarouselProps): ReactElement {
  const shouldReduceMotion = useReducedMotion();
  const carouselRef = useRef<HTMLElement>(null);
  const copy = getUiCopy(filters.language);

  const currentCategorySlug = currentPrompt?.category.slug ?? null;
  const { color } = getCategoryTheme(currentCategorySlug);
  const slideCustom: PromptSlideCustomInterface = shouldReduceMotion
    ? { direction: 0, exitDistance: 0 }
    : slide;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (
        event.target instanceof HTMLElement &&
        event.target.closest(
          "input, select, textarea, [role=dialog], [role=alertdialog]",
        )
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        onStep(1);
      }

      if (event.key === "ArrowLeft") {
        onStep(-1);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onStep]);

  function handleDragEnd(
    _event: PointerEvent | MouseEvent | TouchEvent,
    info: PanInfo,
  ): void {
    // A swiped prompt leaves through the edge it was dragged towards, instead of
    // springing back to the center first.
    const exitDistance =
      carouselRef.current?.offsetWidth ?? PROMPT_SLIDE_DISTANCE;

    if (info.offset.x < -SWIPE_DISTANCE) {
      onStep(1, exitDistance);
    }

    if (info.offset.x > SWIPE_DISTANCE) {
      onStep(-1, exitDistance);
    }
  }

  return (
    // The gradient fills the nearest positioned ancestor (the page's main area),
    // so it also runs behind the collection switch above the deck.
    <div className="flex flex-1 flex-col">
      {/* One gradient layer per category color, cross-faded so the background transition stays on opacity only. */}
      <AnimatePresence initial={false}>
        <motion.div
          key={color}
          aria-hidden
          variants={fade}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${color}33, transparent 70%)`,
          }}
        />
      </AnimatePresence>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-4 pb-8">
        <PromptFilterMenu
          options={filterOptions}
          currentCategorySlug={currentCategorySlug}
        />

        {currentPrompt === null ? (
          <div
            className="flex flex-1 flex-col items-center justify-center gap-2 text-center"
            data-testid="prompt-empty"
          >
            <p className="font-display text-2xl text-slate-700">{emptyTitle}</p>
            <p className="text-slate-500">{emptyHint}</p>
          </div>
        ) : (
          <>
            <section
              ref={carouselRef}
              aria-roledescription="carousel"
              aria-live="polite"
              className="relative flex w-full flex-1 items-center justify-center overflow-hidden py-2"
            >
              <AnimatePresence mode="wait" custom={slideCustom} initial={false}>
                {/* Keyed by deck position: later rounds repeat prompts, but never a position. */}
                <motion.div
                  key={index}
                  custom={slideCustom}
                  variants={promptSlide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={handleDragEnd}
                  className="w-full cursor-grab touch-pan-y px-2 active:cursor-grabbing"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </section>

            <nav
              className="flex items-center gap-4"
              aria-label={copy.swipeHint}
            >
              <Button
                variant="outline"
                size="icon"
                onClick={() => onStep(-1)}
                disabled={isFirst}
                aria-label={copy.previousPrompt}
                title={copy.previousPrompt}
                data-testid="prompt-previous"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </Button>
              {/* Answering is the main action, so it sits between the arrows, in thumb reach. */}
              <Link
                href={newEntryHref({
                  prompt: currentPrompt,
                  language: filters.language,
                })}
                className={cn(
                  buttonVariants({ variant: "primary" }),
                  "h-12 px-6 text-base",
                )}
                data-testid="prompt-write"
              >
                <PenLine className="size-4" aria-hidden />
                {copy.writeAboutThis}
              </Link>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onStep(1)}
                disabled={isLast}
                aria-label={copy.nextPrompt}
                title={copy.nextPrompt}
                data-testid="prompt-next"
              >
                <ChevronRight className="size-6" aria-hidden />
              </Button>
            </nav>
          </>
        )}

        {footer}
      </div>
    </div>
  );
}

export { PromptCarousel };
