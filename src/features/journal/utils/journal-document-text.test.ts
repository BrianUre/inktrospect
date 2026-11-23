import { describe, expect, it } from "vitest";

import {
  emptyDocument,
  longText,
  sampleDocument,
  sampleDocumentText,
  sampleDocumentWordCount,
} from "../fixtures/journal-fixtures";
import {
  countWords,
  createExcerpt,
  EXCERPT_MAX_LENGTH,
  extractDocumentText,
} from "./journal-document-text";

describe("extractDocumentText", () => {
  it("extracting a document's text puts each block and line break on its own line", () => {
    // Act
    const text = extractDocumentText(sampleDocument);

    // Assert
    expect(text).toBe(sampleDocumentText);
  });

  it("extracting an empty document returns no text", () => {
    // Act
    const text = extractDocumentText(emptyDocument);

    // Assert
    expect(text).toBe("");
  });
});

describe("countWords", () => {
  it("counting the words of a text counts each whitespace-separated word", () => {
    // Act
    const count = countWords(sampleDocumentText);

    // Assert
    expect(count).toBe(sampleDocumentWordCount);
  });

  it("counting the words of an empty text returns zero", () => {
    // Act
    const count = countWords("");

    // Assert
    expect(count).toBe(0);
  });
});

describe("createExcerpt", () => {
  it("excerpting a long text cuts it to the excerpt length and marks the cut", () => {
    // Act
    const excerpt = createExcerpt(longText);

    // Assert
    expect({
      isShortEnough: excerpt.length <= EXCERPT_MAX_LENGTH + 1,
      end: excerpt.at(-1),
    }).toEqual({
      isShortEnough: true,
      end: "…",
    });
  });
});
