import { describe, expect, it } from "vitest";

import {
  firstPrompt,
  secondPrompt,
  thirdPrompt,
} from "../fixtures/prompt-fixtures";
import {
  appendBatch,
  clampIndex,
  PREFETCH_THRESHOLD,
  shouldFetchMore,
} from "./prompt-deck";

describe("appendBatch", () => {
  it("appending a batch that overlaps the deck adds only the new prompts", () => {
    // Setup
    const deck = [firstPrompt, secondPrompt];

    // Act
    const result = appendBatch(deck, [secondPrompt, thirdPrompt]);

    // Assert
    expect(result).toEqual([firstPrompt, secondPrompt, thirdPrompt]);
  });
});

describe("shouldFetchMore", () => {
  it("nearing the end of the deck requests another batch", () => {
    // Act
    const result = shouldFetchMore({
      deckSize: PREFETCH_THRESHOLD + 1,
      currentIndex: 1,
      isExhausted: false,
    });

    // Assert
    expect(result).toBe(true);
  });

  it("nearing the end of an exhausted deck requests nothing", () => {
    // Act
    const result = shouldFetchMore({
      deckSize: PREFETCH_THRESHOLD + 1,
      currentIndex: 1,
      isExhausted: true,
    });

    // Assert
    expect(result).toBe(false);
  });
});

describe("clampIndex", () => {
  it("stepping past the last prompt keeps the index on the last prompt", () => {
    // Setup
    const deckSize = 3;

    // Act
    const result = clampIndex({ index: deckSize, deckSize });

    // Assert
    expect(result).toBe(deckSize - 1);
  });
});
