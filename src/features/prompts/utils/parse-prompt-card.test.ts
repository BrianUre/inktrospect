import { describe, expect, it } from "vitest";

import {
  firstPrompt,
  invalidShapeErrorCode,
  promptCardRowMissingContent,
  validPromptCardRow,
} from "../fixtures/prompt-fixtures";
import { parsePromptCard, parsePromptCards } from "./parse-prompt-card";

describe("parsePromptCard", () => {
  it("parsing a well-formed row returns the prompt", () => {
    // Act
    const result = parsePromptCard(validPromptCardRow);

    // Assert
    expect(result).toEqual({ ok: true, value: firstPrompt });
  });

  it("parsing a row without content returns an invalid-shape error", () => {
    // Act
    const result = parsePromptCard(promptCardRowMissingContent);

    // Assert
    expect(result.ok ? null : result.error.code).toBe(invalidShapeErrorCode);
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
