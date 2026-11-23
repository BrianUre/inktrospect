import { describe, expect, it } from "vitest";

import {
  entryInput,
  errorCodes,
  notBase64,
  passkeySlotInput,
  passphraseSlotInput,
  recoverySlotInput,
} from "../fixtures/journal-fixtures";
import {
  parseAddedJournalKeyInput,
  parseJournalEntryInput,
  parseJournalVaultInput,
  parseReplacedJournalKeyInput,
} from "./journal-input";

describe("parseJournalEntryInput", () => {
  it("parsing well-formed ciphertext accepts it", () => {
    // Act
    const parsed = parseJournalEntryInput(entryInput);

    // Assert
    expect(parsed.ok).toBe(true);
  });

  it("parsing a body that isn't base64 rejects it", () => {
    // Act
    const parsed = parseJournalEntryInput({
      ...entryInput,
      bodyCiphertext: notBase64,
    });

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidInput },
    });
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
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidInput },
    });
  });
});

describe("parseAddedJournalKeyInput", () => {
  it("adding a second recovery key is rejected", () => {
    // Act
    const parsed = parseAddedJournalKeyInput(recoverySlotInput);

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidInput },
    });
  });

  it("adding a passphrase without its Argon2 parameters is rejected", () => {
    // Act
    const parsed = parseAddedJournalKeyInput({
      ...passphraseSlotInput,
      kdfParams: null,
    });

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidInput },
    });
  });
});

describe("parseReplacedJournalKeyInput", () => {
  it("replacing a passkey in place is rejected", () => {
    // Act
    const parsed = parseReplacedJournalKeyInput(passkeySlotInput);

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidInput },
    });
  });
});
