import { describe, expect, it } from "vitest";

import {
  anonymousPromptRow,
  communityPromptRow,
  communityPromptRowWithoutCount,
  sharedPrompt,
} from "@/features/prompts/fixtures/community-fixtures";
import {
  firstPrompt,
  promptCardRowMissingContent,
  validPromptCardRow,
} from "@/features/prompts/fixtures/prompt-fixtures";

import { errorKinds } from "./fixtures/data-access-fixtures";
import {
  parseCommunityPrompts,
  parsePromptCard,
  parsePromptCards,
} from "./prompt-rows";

describe("parsePromptCard", () => {
  it("parsing a well-formed row returns the prompt", () => {
    // Act
    const result = parsePromptCard(validPromptCardRow);

    // Assert
    expect(result).toEqual({ ok: true, value: firstPrompt });
  });

  it("parsing a row without content returns an invalid-data error", () => {
    // Act
    const result = parsePromptCard(promptCardRowMissingContent);

    // Assert
    expect(result.ok ? null : result.error.kind).toBe(errorKinds.invalidData);
  });
});

describe("parsePromptCards", () => {
  it("parsing a batch with one malformed row fails the whole batch", () => {
    // Act
    const result = parsePromptCards([
      validPromptCardRow,
      promptCardRowMissingContent,
    ]);

    // Assert
    expect(result.ok).toBe(false);
  });
});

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
    expect(result.ok ? null : result.error.kind).toBe(errorKinds.invalidData);
  });
});
