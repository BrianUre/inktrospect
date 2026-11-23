import { describe, expect, it } from "vitest";

import {
  emptySearchParamsResult,
  inspoSearchParams,
  inspoSearchParamsResult,
  malformedSearchParams,
  promptSearchParams,
  promptSearchParamsResult,
} from "../fixtures/journal-fixtures";
import { parseNewEntrySearchParams } from "./new-entry-search-params";

describe("parseNewEntrySearchParams", () => {
  it("opening a new entry from a prompt reads the prompt and its language", () => {
    // Act
    const parsed = parseNewEntrySearchParams(promptSearchParams);

    // Assert
    expect(parsed).toEqual(promptSearchParamsResult);
  });

  it("opening a new entry from an Inspo idea reads the idea and defaults the language", () => {
    // Act
    const parsed = parseNewEntrySearchParams(inspoSearchParams);

    // Assert
    expect(parsed).toEqual(inspoSearchParamsResult);
  });

  it("opening a new entry with malformed params ignores them", () => {
    // Act
    const parsed = parseNewEntrySearchParams(malformedSearchParams);

    // Assert
    expect(parsed).toEqual(emptySearchParamsResult);
  });
});
