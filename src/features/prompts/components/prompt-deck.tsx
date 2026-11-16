"use client";

import {
  AnimatePresence,
  motion,
  type PanInfo,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import {
  type ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { fade, promptSlide } from "@/lib/animations/variants";
import { createClient } from "@/lib/supabase/client";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { getRandomPrompts } from "../api/get-random-prompts";
import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { PromptFiltersInterface, PromptInterface } from "../types/prompt";
import { getCategoryTheme } from "../utils/category-theme";
import {
  appendBatch,
  BATCH_SIZE,
  clampIndex,
  shouldFetchMore,
} from "../utils/prompt-deck";
import {
  isSwipingTooFast,
  recordSwipe,
  SWIPE_PAUSE_MS,
} from "../utils/swipe-pace";
import { getUiCopy } from "../utils/ui-copy";
import { PromptCard } from "./prompt-card";
import { PromptFilterMenu } from "./prompt-filter-menu";

/** Horizontal drag distance, in pixels, that counts as a swipe. */
const SWIPE_DISTANCE = 80;

interface PromptDeckProps {
  initialPrompts: PromptInterface[];
  dailyPromptId: number | null;
  /** True when the first batch already held every prompt matching the filters. */
  isInitiallyExhausted: boolean;
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
}

function PromptDeck({
  initialPrompts,
  dailyPromptId,
  isInitiallyExhausted,
  filters,
  filterOptions,
}: PromptDeckProps): ReactElement {
  const [supabase] = useState(createClient);
  const { setFilters } = usePromptFilters();
  const shouldReduceMotion = useReducedMotion();
  const copy = getUiCopy(filters.language);

  const [deck, setDeck] = useState(initialPrompts);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isExhausted, setIsExhausted] = useState(isInitiallyExhausted);
  const [isPaused, setIsPaused] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const isFetchingRef = useRef(false);
  const swipeTimestampsRef = useRef<number[]>([]);

  const currentPrompt = deck.at(index) ?? null;
  const currentCategorySlug = currentPrompt?.category.slug ?? null;
  const { color } = getCategoryTheme(currentCategorySlug);
  const isLastPrompt = index >= deck.length - 1;

  const loadMore = useCallback(async (): Promise<void> => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    const result = await getRandomPrompts(supabase, {
      filters,
      excludeIds: deck.map((prompt) => prompt.id),
    });
    isFetchingRef.current = false;

    if (!result.ok) {
      toast.error(copy.loadFailed);
      return;
    }

    // A short batch means the server has nothing left for these filters.
    if (result.value.length < BATCH_SIZE) {
      setIsExhausted(true);
    }

    setDeck((previous) => appendBatch(previous, result.value));
  }, [supabase, filters, deck, copy.loadFailed]);

  const goTo = useCallback(
    (step: 1 | -1): void => {
      if (isPaused) {
        return;
      }

      const nextIndex = clampIndex({
        index: index + step,
        deckSize: deck.length,
      });

      if (nextIndex === index) {
        return;
      }

      // Only forward swipes count toward pace: going back to re-read is never rushing.
      if (step === 1) {
        swipeTimestampsRef.current = recordSwipe(
          swipeTimestampsRef.current,
          performance.now(),
        );
      }

      if (step === 1 && isSwipingTooFast(swipeTimestampsRef.current)) {
        swipeTimestampsRef.current = [];
        setIsPaused(true);
        toast(copy.slowDown, { duration: SWIPE_PAUSE_MS });
        window.setTimeout(() => setIsPaused(false), SWIPE_PAUSE_MS);
        return;
      }

      setDirection(step);
      setIndex(nextIndex);

      if (
        shouldFetchMore({
          deckSize: deck.length,
          currentIndex: nextIndex,
          isExhausted,
        })
      ) {
        void loadMore();
      }
    },
    [isPaused, index, deck.length, isExhausted, loadMore, copy.slowDown],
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
    if (info.offset.x < -SWIPE_DISTANCE) {
      goTo(1);
    }

    if (info.offset.x > SWIPE_DISTANCE) {
      goTo(-1);
    }
  }

  async function handleShuffle(): Promise<void> {
    setIsShuffling(true);
    const result = await getRandomPrompts(supabase, { filters });
    setIsShuffling(false);

    if (!result.ok) {
      toast.error(copy.loadFailed);
      return;
    }

    setDeck(result.value);
    setIndex(0);
    setDirection(1);
    setIsExhausted(result.value.length < BATCH_SIZE);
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
              aria-roledescription="carousel"
              aria-live="polite"
              className="relative flex w-full flex-1 items-center justify-center overflow-hidden py-8"
            >
              <AnimatePresence
                mode="wait"
                custom={shouldReduceMotion ? 0 : direction}
                initial={false}
              >
                <motion.div
                  key={currentPrompt.id}
                  custom={shouldReduceMotion ? 0 : direction}
                  variants={promptSlide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag={isPaused ? false : "x"}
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

            {isExhausted && isLastPrompt ? (
              <div
                className="mb-6 flex flex-col items-center gap-3 text-center"
                data-testid="prompt-deck-end"
              >
                <p className="text-slate-500">{copy.endOfDeck}</p>
                <Button
                  variant="outline"
                  onClick={handleShuffle}
                  isLoading={isShuffling}
                >
                  <Shuffle className="size-4" aria-hidden />
                  {copy.shuffleAgain}
                </Button>
              </div>
            ) : null}

            <nav
              className="flex items-center gap-6"
              aria-label={copy.swipeHint}
            >
              <Button
                variant="outline"
                size="icon"
                onClick={() => goTo(-1)}
                disabled={index === 0 || isPaused}
                aria-label={copy.previousPrompt}
                title={copy.previousPrompt}
                data-testid="prompt-previous"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </Button>
              <span className="hidden text-sm text-slate-400 sm:inline">
                {copy.swipeHint}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => goTo(1)}
                disabled={isLastPrompt || isPaused}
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
