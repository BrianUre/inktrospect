import { describe, expect, it } from "vitest";

import {
  fragmentWithoutText,
  inspoFragment,
  inspoFragmentSource,
  malformedFragment,
  promptFragment,
  promptFragmentSource,
} from "../fixtures/journal-fixtures";
import { parseNewEntryFragment } from "./new-entry-fragment";

describe("parseNewEntryFragment", () => {
  it("opening a new entry from a prompt reads the prompt, its language and its text", () => {
    // Act
    const source = parseNewEntryFragment(promptFragment);

    // Assert
    expect(source).toEqual(promptFragmentSource);
  });

  it("opening a new entry from an Inspo idea reads the idea and its title", () => {
    // Act
    const source = parseNewEntryFragment(inspoFragment);

    // Assert
    expect(source).toEqual(inspoFragmentSource);
  });

  it("opening a new entry from a prompt without its text starts a blank entry", () => {
    // Act
    const source = parseNewEntryFragment(fragmentWithoutText);

    // Assert
    expect(source).toBeNull();
  });

  it("opening a new entry with malformed ids starts a blank entry", () => {
    // Act
    const source = parseNewEntryFragment(malformedFragment);

    // Assert
    expect(source).toBeNull();
  });
});
