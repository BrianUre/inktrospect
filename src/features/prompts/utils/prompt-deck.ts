import type { PromptInterface } from "../types/prompt";

/** Once fewer than this many prompts remain ahead, the next batch is requested. */
const PREFETCH_THRESHOLD = 4;

const BATCH_SIZE = 10;

/**
 * An endless deck made of shuffled rounds. A round holds every prompt matching the filters once,
 * in random order; when it runs out, the next round starts with a fresh shuffle. Earlier rounds
 * stay in `prompts` so the visitor can still go back.
 */
interface PromptDeckInterface<T extends PromptInterface = PromptInterface> {
  prompts: T[];
  /** Position in `prompts` where the current round begins. */
  roundStart: number;
  /** True once the server has returned every prompt of the current round. */
  isRoundComplete: boolean;
}

/** Appends `batch` to `prompts`, dropping any prompt `prompts` already holds. */
function mergePrompts<T extends PromptInterface>(
  prompts: T[],
  batch: T[],
): T[] {
  const knownIds = new Set(prompts.map((prompt) => prompt.id));

  return [...prompts, ...batch.filter((prompt) => !knownIds.has(prompt.id))];
}

function createPromptDeck<T extends PromptInterface>({
  prompts,
  isRoundComplete,
}: {
  prompts: T[];
  isRoundComplete: boolean;
}): PromptDeckInterface<T> {
  return { prompts, roundStart: 0, isRoundComplete };
}

/** The prompts the next request must skip: everything already dealt in the current round. */
function getExcludedIds(deck: PromptDeckInterface): number[] {
  if (deck.isRoundComplete) {
    return [];
  }

  return deck.prompts.slice(deck.roundStart).map((prompt) => prompt.id);
}

/** Reorders a new round's first batch so it doesn't open with the prompt that closed the last round. */
function avoidLeadingRepeat<T extends PromptInterface>(
  batch: T[],
  previousId: number | undefined,
): T[] {
  const [first, ...rest] = batch;

  if (first?.id !== previousId || rest.length === 0) {
    return batch;
  }

  return [...rest, first];
}

/**
 * Adds a batch fetched with `getExcludedIds(deck)`. A short batch means the server had nothing
 * else left, so the round is complete and the next batch starts a new one. Returns the same deck
 * when there is nothing new to add.
 */
function appendBatch<T extends PromptInterface>(
  deck: PromptDeckInterface<T>,
  batch: T[],
): PromptDeckInterface<T> {
  const isRoundComplete = batch.length < BATCH_SIZE;

  if (!deck.isRoundComplete) {
    const round = deck.prompts.slice(deck.roundStart);
    const freshPrompts = mergePrompts(round, batch).slice(round.length);

    return {
      prompts: [...deck.prompts, ...freshPrompts],
      roundStart: deck.roundStart,
      isRoundComplete,
    };
  }

  const previousId = deck.prompts.at(-1)?.id;

  // Nothing to shuffle into: no prompts at all, or only the one already showing.
  if (batch.every((prompt) => prompt.id === previousId)) {
    return deck;
  }

  return {
    prompts: [...deck.prompts, ...avoidLeadingRepeat(batch, previousId)],
    roundStart: deck.prompts.length,
    isRoundComplete,
  };
}

/** Replaces every copy of one prompt (earlier rounds hold it too) with `update(prompt)`. */
function updatePrompt<T extends PromptInterface>(
  deck: PromptDeckInterface<T>,
  promptId: number,
  update: (prompt: T) => T,
): PromptDeckInterface<T> {
  return {
    ...deck,
    prompts: deck.prompts.map((prompt) =>
      prompt.id === promptId ? update(prompt) : prompt,
    ),
  };
}

/** Drops every copy of one prompt, keeping the round boundary on the same prompt. */
function removePrompt<T extends PromptInterface>(
  deck: PromptDeckInterface<T>,
  promptId: number,
): PromptDeckInterface<T> {
  const removedBeforeRound = deck.prompts
    .slice(0, deck.roundStart)
    .filter((prompt) => prompt.id === promptId).length;

  return {
    prompts: deck.prompts.filter((prompt) => prompt.id !== promptId),
    roundStart: deck.roundStart - removedBeforeRound,
    isRoundComplete: deck.isRoundComplete,
  };
}

/**
 * Deals a prompt into the deck at `position`, so a prompt the reader just shared comes up
 * next. Inside the current round it also keeps the server from dealing it again this round.
 */
function insertPrompt<T extends PromptInterface>(
  deck: PromptDeckInterface<T>,
  position: number,
  prompt: T,
): PromptDeckInterface<T> {
  const index = Math.min(Math.max(position, 0), deck.prompts.length);

  return {
    prompts: [
      ...deck.prompts.slice(0, index),
      prompt,
      ...deck.prompts.slice(index),
    ],
    roundStart: index < deck.roundStart ? deck.roundStart + 1 : deck.roundStart,
    isRoundComplete: deck.isRoundComplete,
  };
}

function shouldFetchMore({
  deckSize,
  currentIndex,
}: {
  deckSize: number;
  currentIndex: number;
}): boolean {
  return deckSize - 1 - currentIndex < PREFETCH_THRESHOLD;
}

function clampIndex({
  index,
  deckSize,
}: {
  index: number;
  deckSize: number;
}): number {
  return Math.min(Math.max(index, 0), Math.max(deckSize - 1, 0));
}

export {
  appendBatch,
  BATCH_SIZE,
  clampIndex,
  createPromptDeck,
  getExcludedIds,
  insertPrompt,
  mergePrompts,
  PREFETCH_THRESHOLD,
  removePrompt,
  shouldFetchMore,
  updatePrompt,
};
export type { PromptDeckInterface };
