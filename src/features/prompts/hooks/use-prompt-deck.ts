"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import type { DataAccessError } from "@/data-access/data-access-error";
import {
  PROMPT_SLIDE_DISTANCE,
  type PromptSlideCustomInterface,
} from "@/lib/animations/variants";
import type { Result } from "@/types/result";

import type { PromptInterface } from "../types/prompt";
import {
  appendBatch,
  clampIndex,
  createPromptDeck,
  getExcludedIds,
  insertPrompt,
  type PromptDeckInterface,
  removePrompt,
  shouldFetchMore,
  updatePrompt,
} from "../utils/prompt-deck";

interface UsePromptDeckOptions<T extends PromptInterface> {
  initialPrompts: T[];
  /** True when the first batch already held every prompt matching the filters. */
  isFirstRoundComplete: boolean;
  /** Fetches the next batch, skipping the prompts already dealt this round. */
  loadBatch: (excludeIds: number[]) => Promise<Result<T[], DataAccessError>>;
  loadFailedMessage: string;
}

interface UsePromptDeckInterface<T extends PromptInterface> {
  currentPrompt: T | null;
  /** Position of the prompt on screen; the carousel keys its slide on it. */
  index: number;
  isFirst: boolean;
  isLast: boolean;
  slide: PromptSlideCustomInterface;
  goTo: (step: 1 | -1, exitDistance?: number) => void;
  update: (promptId: number, change: (prompt: T) => T) => void;
  remove: (promptId: number) => void;
  /** Deals a prompt in right after the one on screen and moves to it. */
  dealNext: (prompt: T) => void;
}

/** The deck and the reader's place in it, kept together so one change can't outrun the other. */
interface DeckStateInterface<T extends PromptInterface> {
  deck: PromptDeckInterface<T>;
  index: number;
  slide: PromptSlideCustomInterface;
}

/**
 * The deck behind the prompt carousel: an endless run of shuffled rounds fetched a batch ahead
 * of the reader, plus the position they're at. Prompts can be changed or pulled while dealt,
 * so the reader's votes, reports and deletions show without a reload. Changes are applied to
 * the latest state, never to a snapshot: a vote landing while a batch loads must survive it.
 */
function usePromptDeck<T extends PromptInterface>({
  initialPrompts,
  isFirstRoundComplete,
  loadBatch,
  loadFailedMessage,
}: UsePromptDeckOptions<T>): UsePromptDeckInterface<T> {
  const [state, setState] = useState<DeckStateInterface<T>>(() => ({
    deck: createPromptDeck({
      prompts: initialPrompts,
      isRoundComplete: isFirstRoundComplete,
    }),
    index: 0,
    slide: { direction: 1, exitDistance: PROMPT_SLIDE_DISTANCE },
  }));
  const isFetchingRef = useRef(false);

  const { deck, index, slide } = state;
  const deckSize = deck.prompts.length;

  const loadMore = useCallback(
    async (currentIndex: number): Promise<void> => {
      if (isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;
      let nextDeck = deck;

      // Keep going while the queue is short, so a round that runs out is followed straight away
      // by the next shuffled one and the reader never reaches an end.
      while (
        shouldFetchMore({ deckSize: nextDeck.prompts.length, currentIndex })
      ) {
        const result = await loadBatch(getExcludedIds(nextDeck));

        if (!result.ok) {
          toast.error(loadFailedMessage);
          break;
        }

        const batch = result.value;
        const grownDeck = appendBatch(nextDeck, batch);

        if (grownDeck === nextDeck) {
          break;
        }

        nextDeck = grownDeck;
        setState((current) => ({
          ...current,
          deck: appendBatch(current.deck, batch),
        }));
      }

      isFetchingRef.current = false;
    },
    [deck, loadBatch, loadFailedMessage],
  );

  const goTo = useCallback(
    (step: 1 | -1, exitDistance: number = PROMPT_SLIDE_DISTANCE): void => {
      const nextIndex = clampIndex({ index: index + step, deckSize });

      if (nextIndex === index) {
        return;
      }

      setState((current) => ({
        ...current,
        index: nextIndex,
        slide: { direction: step, exitDistance },
      }));

      if (shouldFetchMore({ deckSize, currentIndex: nextIndex })) {
        void loadMore(nextIndex);
      }
    },
    [index, deckSize, loadMore],
  );

  function update(promptId: number, change: (prompt: T) => T): void {
    setState((current) => ({
      ...current,
      deck: updatePrompt(current.deck, promptId, change),
    }));
  }

  function remove(promptId: number): void {
    setState((current) => {
      const nextDeck = removePrompt(current.deck, promptId);
      // Copies pulled from behind the reader shift the one on screen back by as many places.
      const removedBefore = current.deck.prompts
        .slice(0, current.index)
        .filter((prompt) => prompt.id === promptId).length;

      return {
        ...current,
        deck: nextDeck,
        index: clampIndex({
          index: current.index - removedBefore,
          deckSize: nextDeck.prompts.length,
        }),
      };
    });

    if (shouldFetchMore({ deckSize: deckSize - 1, currentIndex: index })) {
      void loadMore(index);
    }
  }

  function dealNext(prompt: T): void {
    setState((current) => {
      const position =
        current.deck.prompts.length === 0 ? 0 : current.index + 1;

      return {
        deck: insertPrompt(current.deck, position, prompt),
        index: position,
        slide: { direction: 1, exitDistance: PROMPT_SLIDE_DISTANCE },
      };
    });
  }

  return {
    currentPrompt: deck.prompts.at(index) ?? null,
    index,
    isFirst: index === 0,
    isLast: index >= deckSize - 1,
    slide,
    goTo,
    update,
    remove,
    dealNext,
  };
}

export { usePromptDeck };
export type { UsePromptDeckInterface };
