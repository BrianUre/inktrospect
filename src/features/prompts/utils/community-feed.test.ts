import { describe, expect, it } from "vitest";

import {
  fullPage,
  otherSharedPrompt,
  sharedPrompt,
  shortPage,
  votedPrompt,
} from "../fixtures/community-fixtures";
import {
  appendPage,
  hasMorePages,
  removePrompt,
  setVote,
} from "./community-feed";

describe("appendPage", () => {
  it("appending a page skips prompts already listed", () => {
    // Act
    const result = appendPage(
      [sharedPrompt],
      [sharedPrompt, otherSharedPrompt],
    );

    // Assert
    expect(result).toEqual([sharedPrompt, otherSharedPrompt]);
  });
});

describe("hasMorePages", () => {
  it("a full page means there may be more", () => {
    // Act
    const result = hasMorePages(fullPage);

    // Assert
    expect(result).toBe(true);
  });

  it("a short page means the list is complete", () => {
    // Act
    const result = hasMorePages(shortPage);

    // Assert
    expect(result).toBe(false);
  });
});

describe("setVote", () => {
  it("upvoting a prompt marks it voted and raises its count", () => {
    // Act
    const [result] = setVote([sharedPrompt], {
      promptId: sharedPrompt.id,
      hasVoted: true,
    });

    // Assert
    expect(result).toMatchObject({
      hasVoted: true,
      voteCount: sharedPrompt.voteCount + 1,
    });
  });

  it("taking back a vote lowers the count", () => {
    // Act
    const [result] = setVote([votedPrompt], {
      promptId: votedPrompt.id,
      hasVoted: false,
    });

    // Assert
    expect(result).toMatchObject({ hasVoted: false, voteCount: 0 });
  });

  it("voting for a prompt already voted for leaves its count alone", () => {
    // Act
    const [result] = setVote([votedPrompt], {
      promptId: votedPrompt.id,
      hasVoted: true,
    });

    // Assert
    expect(result).toBe(votedPrompt);
  });
});

describe("removePrompt", () => {
  it("removing a prompt drops only that prompt", () => {
    // Act
    const result = removePrompt(
      [sharedPrompt, otherSharedPrompt],
      sharedPrompt.id,
    );

    // Assert
    expect(result).toEqual([otherSharedPrompt]);
  });
});
