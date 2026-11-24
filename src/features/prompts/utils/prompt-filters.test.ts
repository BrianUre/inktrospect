import { describe, expect, it } from "vitest";

import {
  defaultLanguage,
  parsedFilters,
  searchParams,
  unknownLanguage,
} from "../fixtures/prompt-fixtures";
import { resolveLanguage } from "./language";
import { parsePromptFilters } from "./prompt-filters";

describe("parsePromptFilters", () => {
  it("parsing valid search params returns the matching filters", () => {
    // Act
    const result = parsePromptFilters(searchParams.valid);

    // Assert
    expect(result).toEqual(parsedFilters.valid);
  });

  it("parsing malformed search params falls back to the defaults", () => {
    // Act
    const result = parsePromptFilters(searchParams.malformed);

    // Assert
    expect(result).toEqual(parsedFilters.defaults);
  });

  it("parsing community search params drops the tag", () => {
    // Act
    const result = parsePromptFilters(searchParams.community);

    // Assert
    expect(result).toEqual(parsedFilters.community);
  });
});

describe("resolveLanguage", () => {
  it("resolving an unsupported language returns the default language", () => {
    // Act
    const result = resolveLanguage(unknownLanguage);

    // Assert
    expect(result).toBe(defaultLanguage);
  });
});
