import { describe, expect, it } from "vitest";

import { databaseErrors, failureCodes } from "../fixtures/community-fixtures";
import {
  isAlreadyDone,
  toCommunityWriteFailure,
} from "./community-write-failure";

describe("toCommunityWriteFailure", () => {
  it("input the database refused becomes an input error", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.invalidInput);

    // Assert
    expect(result.code).toBe(failureCodes.invalidInput);
  });

  it("an existing prompt becomes a duplicate error", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.duplicate);

    // Assert
    expect(result.code).toBe(failureCodes.duplicate);
  });

  it("too many submissions becomes a rate-limit error", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.rateLimited);

    // Assert
    expect(result.code).toBe(failureCodes.rateLimited);
  });

  it("a write the database forbade means the prompt is unavailable", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.refusedByPolicy);

    // Assert
    expect(result.code).toBe(failureCodes.unavailable);
  });

  it("a prompt deleted meanwhile is unavailable", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.missingPrompt);

    // Assert
    expect(result.code).toBe(failureCodes.unavailable);
  });

  it("anything else becomes a generic write error", () => {
    // Act
    const result = toCommunityWriteFailure(databaseErrors.unexpected);

    // Assert
    expect(result.code).toBe(failureCodes.unexpected);
  });
});

describe("isAlreadyDone", () => {
  it("a vote that already exists counts as done", () => {
    // Act
    const result = isAlreadyDone(databaseErrors.alreadyVoted);

    // Assert
    expect(result).toBe(true);
  });
});
