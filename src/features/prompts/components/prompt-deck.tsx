"use client";

import {
  AnimatePresence,
  motion,
  type PanInfo,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, PenLine } from "lucide-react";
import Link from "next/link";
import {
  type ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  fade,
  PROMPT_SLIDE_DISTANCE,
  promptSlide,
  type PromptSlideCustomInterface,
} from "@/lib/animations/variants";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/utils/cn";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { getRandomPrompts } from "../api/get-random-prompts";
import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { PromptFiltersInterface, PromptInterface } from "../types/prompt";
import { getCategoryTheme } from "../utils/category-theme";
import {
  appendBatch,
  clampIndex,
  createPromptDeck,
  getExcludedIds,
  shouldFetchMore,
} from "../utils/prompt-deck";
import { getUiCopy } from "../utils/ui-copy";
import { PromptCard } from "./prompt-card";
import { PromptFilterMenu } from "./prompt-filter-menu";

/** Horizontal drag distance, in pixels, that counts as a swipe. */
const SWIPE_DISTANCE = 80;

interface PromptDeckProps {
  initialPrompts: PromptInterface[];
  dailyPromptId: number | null;
  /** True when the first batch already held every prompt matching the filters. */
  isFirstRoundComplete: boolean;
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
}

function PromptDeck({
  initialPrompts,
  dailyPromptId,
  isFirstRoundComplete,
  filters,
  filterOptions,
}: PromptDeckProps): ReactElement {
  const [supabase] = useState(createClient);
  const { setFilters } = usePromptFilters();
  const shouldReduceMotion = useReducedMotion();
  const copy = getUiCopy(filters.language);

  const [deck, setDeck] = useState(() =>
    createPromptDeck({
      prompts: initialPrompts,
      isRoundComplete: isFirstRoundComplete,
    }),
  );
  const [index, setIndex] = useState(0);
  const [slide, setSlide] = useState<PromptSlideCustomInterface>({
    direction: 1,
    exitDistance: PROMPT_SLIDE_DISTANCE,
  });
  const carouselRef = useRef<HTMLElement>(null);
  const isFetchingRef = useRef(false);

  const deckSize = deck.prompts.length;
  const currentPrompt = deck.prompts.at(index) ?? null;
  const currentCategorySlug = currentPrompt?.category.slug ?? null;
  const { color } = getCategoryTheme(currentCategorySlug);
  const isLastPrompt = index >= deckSize - 1;
  const slideCustom: PromptSlideCustomInterface = shouldReduceMotion
    ? { direction: 0, exitDistance: 0 }
    : slide;

  const loadMore = useCallback(
    async (currentIndex: number): Promise<void> => {
      if (isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;
      let nextDeck = deck;

      // Keep going while the queue is short, so a round that runs out is followed straight away
      // by the next shuffled one and the visitor never reaches an end.
      while (
        shouldFetchMore({ deckSize: nextDeck.prompts.length, currentIndex })
      ) {
        const result = await getRandomPrompts(supabase, {
          filters,
          excludeIds: getExcludedIds(nextDeck),
        });

        if (!result.ok) {
          toast.error(copy.loadFailed);
          break;
        }

        const grownDeck = appendBatch(nextDeck, result.value);

        if (grownDeck === nextDeck) {
          break;
        }

        nextDeck = grownDeck;
        setDeck(nextDeck);
      }

      isFetchingRef.current = false;
    },
    [supabase, filters, deck, copy.loadFailed],
  );

  const goTo = useCallback(
    (step: 1 | -1, exitDistance: number = PROMPT_SLIDE_DISTANCE): void => {
      const nextIndex = clampIndex({ index: index + step, deckSize });

      if (nextIndex === index) {
        return;
      }

      setSlide({ direction: step, exitDistance });
      setIndex(nextIndex);

      if (shouldFetchMore({ deckSize, currentIndex: nextIndex })) {
        void loadMore(nextIndex);
      }
    },
    [index, deckSize, loadMore],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, select, textarea, [role=dialog]")
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        goTo(1);
      }

      if (event.key === "ArrowLeft") {
        goTo(-1);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goTo]);

  function handleDragEnd(
    _event: PointerEvent | MouseEvent | TouchEvent,
    info: PanInfo,
  ): void {
    // A swiped prompt leaves through the edge it was dragged towards, instead of
    // springing back to the center first.
    const exitDistance =
      carouselRef.current?.offsetWidth ?? PROMPT_SLIDE_DISTANCE;

    if (info.offset.x < -SWIPE_DISTANCE) {
      goTo(1, exitDistance);
    }

    if (info.offset.x > SWIPE_DISTANCE) {
      goTo(-1, exitDistance);
    }
  }

  async function handleTagSelect(tagId: number): Promise<void> {
    await setFilters({ tag: filters.tagId === tagId ? null : tagId });
  }

  return (
    <div className="relative isolate flex flex-1 flex-col">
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

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pb-8">
        <PromptFilterMenu
          options={filterOptions}
          currentCategorySlug={currentCategorySlug}
        />

        {currentPrompt === null ? (
          <div
            className="flex flex-1 flex-col items-center justify-center gap-2 text-center"
            data-testid="prompt-empty"
          >
            <p className="font-display text-2xl text-slate-700">
              {copy.noPrompts}
            </p>
            <p className="text-slate-500">{copy.noPromptsHint}</p>
          </div>
        ) : (
          <>
            <section
              ref={carouselRef}
              aria-roledescription="carousel"
              aria-live="polite"
              className="relative flex w-full flex-1 items-center justify-center overflow-hidden py-8"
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
                  <PromptCard
                    prompt={currentPrompt}
                    isDailyPrompt={currentPrompt.id === dailyPromptId}
                    dailyPromptLabel={copy.promptOfTheDay}
                    selectedTagId={filters.tagId}
                    onTagSelect={handleTagSelect}
                  />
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
                onClick={() => goTo(-1)}
                disabled={index === 0}
                aria-label={copy.previousPrompt}
                title={copy.previousPrompt}
                data-testid="prompt-previous"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </Button>
              {/* Answering is the main action, so it sits between the arrows, in thumb reach. */}
              <Link
                // The fragment never reaches the server, so it can't tell which prompt an entry answers.
                href={`/journal/new#${new URLSearchParams({
                  prompt: String(currentPrompt.id),
                  lang: filters.language,
                  text: currentPrompt.content,
                }).toString()}`}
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
                onClick={() => goTo(1)}
                disabled={isLastPrompt}
                aria-label={copy.nextPrompt}
                title={copy.nextPrompt}
                data-testid="prompt-next"
              >
                <ChevronRight className="size-6" aria-hidden />
              </Button>
            </nav>
          </>
        )}
      </div>
    </div>
  );
}

export { PromptDeck };
