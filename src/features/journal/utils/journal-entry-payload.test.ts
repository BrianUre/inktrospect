import { describe, expect, it } from "vitest";

import {
  documentFirstParagraph,
  errorCodes,
  promptSource,
  sampleDocument,
  sampleDocumentWordCount,
} from "../fixtures/journal-fixtures";
import {
  buildJournalEntryPayload,
  parseJournalEntryBody,
  parseJournalEntryPreview,
} from "./journal-entry-payload";

describe("buildJournalEntryPayload", () => {
  it("building a payload derives the preview's word count from the document", () => {
    // Act
    const payload = buildJournalEntryPayload({
      source: promptSource,
      document: sampleDocument,
    });

    // Assert
    expect(payload.preview.wordCount).toBe(sampleDocumentWordCount);
  });

  it("building a payload starts the preview's excerpt with the document's first lines", () => {
    // Act
    const payload = buildJournalEntryPayload({
      source: null,
      document: sampleDocument,
    });

    // Assert
    expect(payload.preview.excerpt).toContain(documentFirstParagraph);
  });
});

describe("parseJournalEntryBody", () => {
  it("parsing a serialized body returns the source and document it was built from", () => {
    // Setup
    const { body } = buildJournalEntryPayload({
      source: promptSource,
      document: sampleDocument,
    });

    // Act
    const parsed = parseJournalEntryBody(JSON.stringify(body));

    // Assert
    expect(parsed).toEqual({ ok: true, value: body });
  });

  it("parsing text that isn't JSON rejects it as an invalid payload", () => {
    // Act
    const parsed = parseJournalEntryBody(documentFirstParagraph);

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidPayload },
    });
  });
});

describe("parseJournalEntryPreview", () => {
  it("parsing a body as a preview rejects it as an invalid payload", () => {
    // Setup
    const { body } = buildJournalEntryPayload({
      source: null,
      document: sampleDocument,
    });

    // Act
    const parsed = parseJournalEntryPreview(JSON.stringify(body));

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidPayload },
    });
  });
});
