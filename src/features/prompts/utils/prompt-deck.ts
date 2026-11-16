import type { PromptInterface } from "../types/prompt";

/** Once fewer than this many unseen prompts remain ahead, the next batch is requested. */
const PREFETCH_THRESHOLD = 4;

const BATCH_SIZE = 10;

/** Appends a batch, dropping any prompt the deck already holds. */
function appendBatch(
  deck: PromptInterface[],
  batch: PromptInterface[],
): PromptInterface[] {
  const knownIds = new Set(deck.map((prompt) => prompt.id));

  return [...deck, ...batch.filter((prompt) => !knownIds.has(prompt.id))];
}

function shouldFetchMore({
  deckSize,
  currentIndex,
  isExhausted,
}: {
  deckSize: number;
  currentIndex: number;
  isExhausted: boolean;
}): boolean {
  if (isExhausted) {
    return false;
  }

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
  PREFETCH_THRESHOLD,
  shouldFetchMore,
};
