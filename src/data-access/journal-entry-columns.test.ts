import { describe, expect, it } from "vitest";

import {
  encryptedEntryWrite,
  plainEntryWrite,
} from "@/features/journal/fixtures/journal-fixtures";
import { parseJournalEntryPreviewValue } from "@/features/journal/utils/journal-entry-payload";

import {
  toJournalEntryColumns,
  toStoredEntryPart,
} from "./journal-entry-columns";

describe("toJournalEntryColumns", () => {
  it("mapping a plain write sets the JSON columns and clears the ciphertext", () => {
    // Act
    const columns = toJournalEntryColumns(plainEntryWrite);

    // Assert
    expect(columns).toEqual({
      preview: plainEntryWrite.preview,
      body: plainEntryWrite.body,
      preview_ciphertext: null,
      preview_iv: null,
      body_ciphertext: null,
      body_iv: null,
    });
  });

  it("mapping an encrypted write sets the ciphertext and clears the plain columns", () => {
    // Act
    const columns = toJournalEntryColumns(encryptedEntryWrite);

    // Assert
    expect(columns).toEqual({
      preview: null,
      body: null,
      preview_ciphertext: encryptedEntryWrite.previewCiphertext,
      preview_iv: encryptedEntryWrite.previewIv,
      body_ciphertext: encryptedEntryWrite.bodyCiphertext,
      body_iv: encryptedEntryWrite.bodyIv,
    });
  });
});

describe("toStoredEntryPart", () => {
  it("reading a row with ciphertext returns the encrypted part", () => {
    // Act
    const part = toStoredEntryPart(
      {
        plain: null,
        ciphertext: encryptedEntryWrite.previewCiphertext,
        iv: encryptedEntryWrite.previewIv,
      },
      parseJournalEntryPreviewValue,
    );

    // Assert
    expect(part).toEqual({
      form: "encrypted",
      ciphertext: encryptedEntryWrite.previewCiphertext,
      iv: encryptedEntryWrite.previewIv,
    });
  });

  it("reading a plain row returns the parsed value", () => {
    // Act
    const part = toStoredEntryPart(
      { plain: plainEntryWrite.preview, ciphertext: null, iv: null },
      parseJournalEntryPreviewValue,
    );

    // Assert
    expect(part).toEqual({ form: "plain", value: plainEntryWrite.preview });
  });

  it("reading a plain row that doesn't match the schema returns no value", () => {
    // Act
    const part = toStoredEntryPart(
      { plain: { excerpt: 42 }, ciphertext: null, iv: null },
      parseJournalEntryPreviewValue,
    );

    // Assert
    expect(part).toEqual({ form: "plain", value: null });
  });
});
