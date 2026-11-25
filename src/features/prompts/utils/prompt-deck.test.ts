import { describe, expect, it } from "vitest";

import {
  deckMidRound,
  deckRoundComplete,
  deckSecondRound,
  firstPrompt,
  secondPrompt,
  thirdPrompt,
} from "../fixtures/prompt-fixtures";
import {
  appendBatch,
  clampIndex,
  getExcludedIds,
  insertPrompt,
  PREFETCH_THRESHOLD,
  removePrompt,
  shouldFetchMore,
  updatePrompt,
} from "./prompt-deck";

describe("appendBatch", () => {
  it("appending a batch that overlaps the current round adds only the new prompts", () => {
    // Act
    const result = appendBatch(deckMidRound, [secondPrompt, thirdPrompt]);

    // Assert
    expect(result.prompts).toEqual([firstPrompt, secondPrompt, thirdPrompt]);
  });

  it("a short batch completes the round", () => {
    // Act
    const result = appendBatch(deckMidRound, [thirdPrompt]);

    // Assert
    expect(result.isRoundComplete).toBe(true);
  });

  it("appending after a completed round never opens the new round with the prompt on screen", () => {
    // Act
    const result = appendBatch(deckRoundComplete, [thirdPrompt, firstPrompt]);

    // Assert
    expect(result.prompts.at(deckRoundComplete.prompts.length)).toEqual(
      firstPrompt,
    );
  });

  it("appending only the prompt on screen after a completed round leaves the deck unchanged", () => {
    // Act
    const result = appendBatch(deckRoundComplete, [thirdPrompt]);

    // Assert
    expect(result).toBe(deckRoundComplete);
  });
});

describe("getExcludedIds", () => {
  it("a deck mid-round excludes every prompt dealt this round", () => {
    // Act
    const result = getExcludedIds(deckMidRound);

    // Assert
    expect(result).toEqual([firstPrompt.id, secondPrompt.id]);
  });

  it("a completed round excludes nothing so the next round can reshuffle every prompt", () => {
    // Act
    const result = getExcludedIds(deckRoundComplete);

    // Assert
    expect(result).toEqual([]);
  });
});

describe("updatePrompt", () => {
  it("changing a prompt changes every copy of it across rounds", () => {
    // Act
    const result = updatePrompt(deckSecondRound, firstPrompt.id, (prompt) => ({
      ...prompt,
      content: "Changed",
    }));

    // Assert
    expect(
      result.prompts.filter((prompt) => prompt.id === firstPrompt.id),
    ).toEqual([
      { ...firstPrompt, content: "Changed" },
      { ...firstPrompt, content: "Changed" },
    ]);
  });
});

describe("removePrompt", () => {
  it("pulling a prompt dealt in both rounds keeps the second round starting on the same prompt", () => {
    // Act
    const result = removePrompt(deckSecondRound, firstPrompt.id);

    // Assert
    expect(result.prompts).toEqual([secondPrompt, thirdPrompt, secondPrompt]);
    expect(result.prompts.at(result.roundStart)).toEqual(secondPrompt);
  });
});

describe("insertPrompt", () => {
  it("a prompt dealt into the current round is excluded from the next batch", () => {
    // Act
    const result = insertPrompt(deckMidRound, 1, thirdPrompt);

    // Assert
    expect(result.prompts).toEqual([firstPrompt, thirdPrompt, secondPrompt]);
    expect(getExcludedIds(result)).toContain(thirdPrompt.id);
  });

  it("a prompt dealt into an earlier round keeps the current round starting on the same prompt", () => {
    // Act
    const result = insertPrompt(deckSecondRound, 0, thirdPrompt);

    // Assert
    expect(result.prompts.at(result.roundStart)).toEqual(secondPrompt);
  });
});

describe("shouldFetchMore", () => {
  it("nearing the end of the deck requests another batch", () => {
    // Act
    const result = shouldFetchMore({
      deckSize: PREFETCH_THRESHOLD + 1,
      currentIndex: 1,
    });

    // Assert
    expect(result).toBe(true);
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
