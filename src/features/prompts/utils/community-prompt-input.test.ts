import { describe, expect, it } from "vitest";

import {
  failureCodes,
  fieldErrorCodes,
  parsedShareInput,
  promptIds,
  shareFormFields,
} from "../fixtures/community-fixtures";
import {
  parseCommunityPromptInput,
  parsePromptId,
} from "./community-prompt-input";

describe("parseCommunityPromptInput", () => {
  it("parsing a valid form returns the prompt on one trimmed line", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.valid);

    // Assert
    expect(result).toEqual({ ok: true, value: parsedShareInput.valid });
  });

  it("parsing a checked anonymous box posts anonymously", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.anonymous);

    // Assert
    expect(result.ok ? result.value.isAnonymous : null).toBe(true);
  });

  it("parsing a prompt that's short once trimmed rejects the content", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.tooShort);

    // Assert
    expect(result.ok ? null : result.error.fieldErrors).toEqual(
      fieldErrorCodes.tooShort,
    );
  });

  it("parsing a prompt over the limit rejects the content", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.tooLong);

    // Assert
    expect(result.ok ? null : result.error.fieldErrors).toEqual(
      fieldErrorCodes.tooLong,
    );
  });

  it("parsing a form without a category asks for one", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.withoutCategory);

    // Assert
    expect(result.ok ? null : result.error.fieldErrors).toEqual(
      fieldErrorCodes.withoutCategory,
    );
  });

  it("parsing an unsupported language asks for one", () => {
    // Act
    const result = parseCommunityPromptInput(shareFormFields.unknownLanguage);

    // Assert
    expect(result.ok ? null : result.error.fieldErrors).toEqual(
      fieldErrorCodes.unknownLanguage,
    );
  });
});

describe("parsePromptId", () => {
  it("parsing a positive integer returns it", () => {
    // Act
    const result = parsePromptId(promptIds.valid);

    // Assert
    expect(result).toEqual({ ok: true, value: promptIds.valid });
  });

  it("parsing a negative number fails", () => {
    // Act
    const result = parsePromptId(promptIds.negative);

    // Assert
    expect(result.ok ? null : result.error.code).toBe(
      failureCodes.invalidPromptId,
    );
  });

  it("parsing a fraction fails", () => {
    // Act
    const result = parsePromptId(promptIds.fractional);

    // Assert
    expect(result.ok).toBe(false);
  });
});
