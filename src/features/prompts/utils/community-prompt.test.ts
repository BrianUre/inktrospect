import { describe, expect, it } from "vitest";

import {
  dealtSharedPrompt,
  sharedPrompt,
  sharedSubmission,
  votedPrompt,
} from "../fixtures/community-fixtures";
import { buildSharedPrompt, withVote } from "./community-prompt";

describe("withVote", () => {
  it("upvoting a prompt marks it voted and raises its count", () => {
    // Act
    const result = withVote(sharedPrompt, true);

    // Assert
    expect(result).toMatchObject({
      hasVoted: true,
      voteCount: sharedPrompt.voteCount + 1,
    });
  });

  it("taking back a vote lowers the count", () => {
    // Act
    const result = withVote(votedPrompt, false);

    // Assert
    expect(result).toMatchObject({ hasVoted: false, voteCount: 0 });
  });

  it("voting for a prompt already voted for leaves it alone", () => {
    // Act
    const result = withVote(votedPrompt, true);

    // Assert
    expect(result).toBe(votedPrompt);
  });
});

describe("buildSharedPrompt", () => {
  it("a prompt shared anonymously is dealt as the reader's own, unvoted and unsigned", () => {
    // Act
    const result = buildSharedPrompt(sharedSubmission);

    // Assert
    expect(result).toEqual(dealtSharedPrompt);
  });
});
