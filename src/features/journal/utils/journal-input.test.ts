import { describe, expect, it } from "vitest";

import {
  encryptedEntryWrite,
  errorCodes,
  notBase64,
  oversizedDocument,
  passkeySlotInput,
  passphraseSlotInput,
  plainEntryWrite,
  recoverySlotInput,
} from "../fixtures/journal-fixtures";
import {
  isJournalEntryWriteTooLarge,
  parseAddedJournalKeyInput,
  parseEncryptedJournalEntryWrite,
  parseJournalEntryWrite,
  parseJournalVaultInput,
  parseReplacedJournalKeyInput,
} from "./journal-input";

const invalidInput = {
  ok: false,
  error: { code: errorCodes.invalidInput },
};

describe("parseJournalEntryWrite", () => {
  it("parsing well-formed ciphertext accepts it", () => {
    // Act
    const parsed = parseJournalEntryWrite(encryptedEntryWrite);

    // Assert
    expect(parsed.ok).toBe(true);
  });

  it("parsing a body that isn't base64 rejects it", () => {
    // Act
    const parsed = parseJournalEntryWrite({
      ...encryptedEntryWrite,
      bodyCiphertext: notBase64,
    });

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });

  it("parsing ciphertext without the journal it belongs to rejects it", () => {
    // Act
    const parsed = parseJournalEntryWrite({
      ...encryptedEntryWrite,
      vaultId: undefined,
    });

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });

  it("parsing a well-formed plain entry accepts it", () => {
    // Act
    const parsed = parseJournalEntryWrite(plainEntryWrite);

    // Assert
    expect(parsed).toEqual({ ok: true, value: plainEntryWrite });
  });

  it("parsing a plain entry whose preview doesn't match the payload schema rejects it", () => {
    // Act
    const parsed = parseJournalEntryWrite({
      ...plainEntryWrite,
      preview: { ...plainEntryWrite.preview, wordCount: -1 },
    });

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });

  it("parsing a plain entry past the body size cap rejects it", () => {
    // Act
    const parsed = parseJournalEntryWrite({
      ...plainEntryWrite,
      body: { ...plainEntryWrite.body, document: oversizedDocument },
    });

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });
});

describe("parseEncryptedJournalEntryWrite", () => {
  it("parsing a plain entry rejects it", () => {
    // Act
    const parsed = parseEncryptedJournalEntryWrite(plainEntryWrite);

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });
});

describe("isJournalEntryWriteTooLarge", () => {
  it("checking an ordinary plain entry says it fits", () => {
    // Act
    const isTooLarge = isJournalEntryWriteTooLarge(plainEntryWrite);

    // Assert
    expect(isTooLarge).toBe(false);
  });

  it("checking a plain entry past the cap says it's too large", () => {
    // Act
    const isTooLarge = isJournalEntryWriteTooLarge({
      ...plainEntryWrite,
      body: { ...plainEntryWrite.body, document: oversizedDocument },
    });

    // Assert
    expect(isTooLarge).toBe(true);
  });

  it("checking ciphertext past the cap says it's too large", () => {
    // Act
    const isTooLarge = isJournalEntryWriteTooLarge({
      ...encryptedEntryWrite,
      bodyCiphertext: "A".repeat(900_004),
    });

    // Assert
    expect(isTooLarge).toBe(true);
  });
});

describe("parseJournalVaultInput", () => {
  it("parsing a recovery key followed by a passkey accepts the new journal", () => {
    // Act
    const parsed = parseJournalVaultInput([
      recoverySlotInput,
      passkeySlotInput,
    ]);

    // Assert
    expect(parsed.ok).toBe(true);
  });

  it("parsing a new journal without a recovery key rejects it", () => {
    // Act
    const parsed = parseJournalVaultInput([
      passphraseSlotInput,
      passkeySlotInput,
    ]);

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });
});

describe("parseAddedJournalKeyInput", () => {
  it("adding a second recovery key is rejected", () => {
    // Act
    const parsed = parseAddedJournalKeyInput(recoverySlotInput);

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });

  it("adding a passphrase without its Argon2 parameters is rejected", () => {
    // Act
    const parsed = parseAddedJournalKeyInput({
      ...passphraseSlotInput,
      kdfParams: null,
    });

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });
});

describe("parseReplacedJournalKeyInput", () => {
  it("replacing a passkey in place is rejected", () => {
    // Act
    const parsed = parseReplacedJournalKeyInput(passkeySlotInput);

    // Assert
    expect(parsed).toMatchObject(invalidInput);
  });
});
