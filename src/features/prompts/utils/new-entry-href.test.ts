import { describe, expect, it } from "vitest";

import {
  newEntryHrefForPrompt,
  newEntryPrompt,
} from "../fixtures/community-fixtures";
import { newEntryHref } from "./new-entry-href";

describe("newEntryHref", () => {
  it("building the link puts the prompt in the URL fragment", () => {
    // Act
    const result = newEntryHref({ prompt: newEntryPrompt, language: "fr" });

    // Assert
    expect(result).toBe(newEntryHrefForPrompt);
  });
});
