import { describe, expect, it } from "vitest";

import {
  anonymousPromptRow,
  communityPromptRow,
  communityPromptRowWithoutCount,
  sharedPrompt,
} from "../fixtures/community-fixtures";
import { invalidShapeErrorCode } from "../fixtures/prompt-fixtures";
import { parseCommunityPrompts } from "./parse-community-prompts";

describe("parseCommunityPrompts", () => {
  it("parsing a well-formed row returns the prompt with its votes and author", () => {
    // Act
    const result = parseCommunityPrompts([communityPromptRow]);

    // Assert
    expect(result).toEqual({ ok: true, value: [sharedPrompt] });
  });

  it("parsing an anonymous row leaves the author name empty", () => {
    // Act
    const result = parseCommunityPrompts([anonymousPromptRow]);

    // Assert
    expect(result.ok ? result.value[0]?.authorName : undefined).toBeNull();
  });

  it("parsing a page with one malformed row fails the whole page", () => {
    // Act
    const result = parseCommunityPrompts([
      communityPromptRow,
      communityPromptRowWithoutCount,
    ]);

    // Assert
    expect(result.ok ? null : result.error.code).toBe(invalidShapeErrorCode);
  });
});
