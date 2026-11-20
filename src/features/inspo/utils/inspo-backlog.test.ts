import { describe, expect, it } from "vitest";

import {
  completionTimestamp,
  earlierDoneIdea,
  laterDoneIdea,
  mixedIdeas,
  newerOpenIdea,
  olderOpenIdea,
} from "../fixtures/inspo-fixtures";
import { applyInspoIdeaChange, splitInspoIdeas } from "./inspo-backlog";

describe("splitInspoIdeas", () => {
  it("splitting the ideas lists open ones newest first", () => {
    // Act
    const { open } = splitInspoIdeas(mixedIdeas);

    // Assert
    expect(open).toEqual([newerOpenIdea, olderOpenIdea]);
  });

  it("splitting the ideas lists done ones most recently finished first", () => {
    // Act
    const { done } = splitInspoIdeas(mixedIdeas);

    // Assert
    expect(done).toEqual([laterDoneIdea, earlierDoneIdea]);
  });
});

describe("applyInspoIdeaChange", () => {
  it("completing an idea moves it to the done list", () => {
    // Act
    const ideas = applyInspoIdeaChange(mixedIdeas, {
      type: "complete",
      id: olderOpenIdea.id,
      completedAt: completionTimestamp,
    });

    // Assert
    expect(splitInspoIdeas(ideas).done.at(0)?.id).toBe(olderOpenIdea.id);
  });

  it("reopening an idea moves it back to the open list", () => {
    // Act
    const ideas = applyInspoIdeaChange(mixedIdeas, {
      type: "reopen",
      id: laterDoneIdea.id,
    });

    // Assert
    expect(splitInspoIdeas(ideas).open).toContainEqual({
      ...laterDoneIdea,
      completedAt: null,
    });
  });

  it("removing an idea drops it from the list", () => {
    // Act
    const ideas = applyInspoIdeaChange(mixedIdeas, {
      type: "remove",
      id: newerOpenIdea.id,
    });

    // Assert
    expect(ideas).not.toContainEqual(newerOpenIdea);
  });
});
