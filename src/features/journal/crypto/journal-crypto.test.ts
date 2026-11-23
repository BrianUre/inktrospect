import { describe, expect, it } from "vitest";

import {
  entryId,
  errorCodes,
  fastArgon2Params,
  otherEntryId,
  otherUserId,
  passphrase,
  promptSource,
  recoveryKeyBytes,
  sampleDocument,
  userId,
  wrongPassphrase,
} from "../fixtures/journal-fixtures";
import { importAesKey } from "./aes-gcm";
import {
  decryptJournalEntryBody,
  decryptJournalEntryPreview,
  encryptJournalEntry,
} from "./entry-cipher";
import { generateJournalKeyBytes } from "./journal-key";
import { createPassphraseSlot, unlockWithPassphrase } from "./passphrase";
import { createRecoverySlot, unlockWithRecoveryKey } from "./recovery-key";

describe("passphrase slots", () => {
  it("unlocking with the passphrase the slot was made with returns the journal key", async () => {
    // Setup
    const journalKeyBytes = generateJournalKeyBytes();
    const slot = await createPassphraseSlot({
      journalKeyBytes,
      userId,
      passphrase,
      params: fastArgon2Params,
    });

    // Act
    const unlocked = await unlockWithPassphrase({ slot, userId, passphrase });

    // Assert
    expect(unlocked).toEqual({ ok: true, value: journalKeyBytes });
  });

  it("unlocking with a different passphrase fails to decrypt", async () => {
    // Setup
    const journalKeyBytes = generateJournalKeyBytes();
    const slot = await createPassphraseSlot({
      journalKeyBytes,
      userId,
      passphrase,
      params: fastArgon2Params,
    });

    // Act
    const unlocked = await unlockWithPassphrase({
      slot,
      userId,
      passphrase: wrongPassphrase,
    });

    // Assert
    expect(unlocked).toMatchObject({
      ok: false,
      error: { code: errorCodes.decryptionFailed },
    });
  });
});

describe("recovery slots", () => {
  it("unlocking with the recovery key returns the journal key", async () => {
    // Setup
    const journalKeyBytes = generateJournalKeyBytes();
    const slot = await createRecoverySlot({
      journalKeyBytes,
      userId,
      recoveryKeyBytes,
    });

    // Act
    const unlocked = await unlockWithRecoveryKey({
      slot,
      userId,
      recoveryKeyBytes,
    });

    // Assert
    expect(unlocked).toEqual({ ok: true, value: journalKeyBytes });
  });

  it("unlocking another user's slot with the right recovery key fails to decrypt", async () => {
    // Setup
    const journalKeyBytes = generateJournalKeyBytes();
    const slot = await createRecoverySlot({
      journalKeyBytes,
      userId,
      recoveryKeyBytes,
    });

    // Act
    const unlocked = await unlockWithRecoveryKey({
      slot,
      userId: otherUserId,
      recoveryKeyBytes,
    });

    // Assert
    expect(unlocked).toMatchObject({
      ok: false,
      error: { code: errorCodes.decryptionFailed },
    });
  });
});

describe("entry encryption", () => {
  it("decrypting an encrypted entry's body returns the document it was written with", async () => {
    // Setup
    const key = await importAesKey(generateJournalKeyBytes());
    const ciphertext = await encryptJournalEntry({
      key,
      userId,
      entryId,
      source: promptSource,
      document: sampleDocument,
    });

    // Act
    const body = await decryptJournalEntryBody({
      key,
      userId,
      entryId,
      ciphertext: ciphertext.bodyCiphertext,
      iv: ciphertext.bodyIv,
    });

    // Assert
    expect(body).toMatchObject({
      ok: true,
      value: { document: sampleDocument },
    });
  });

  it("decrypting an entry's preview as if it belonged to another entry fails", async () => {
    // Setup
    const key = await importAesKey(generateJournalKeyBytes());
    const ciphertext = await encryptJournalEntry({
      key,
      userId,
      entryId,
      source: null,
      document: sampleDocument,
    });

    // Act
    const preview = await decryptJournalEntryPreview({
      key,
      userId,
      entryId: otherEntryId,
      ciphertext: ciphertext.previewCiphertext,
      iv: ciphertext.previewIv,
    });

    // Assert
    expect(preview).toMatchObject({
      ok: false,
      error: { code: errorCodes.decryptionFailed },
    });
  });

  it("decrypting a preview with the body's nonce and ciphertext fails, because the parts are bound separately", async () => {
    // Setup
    const key = await importAesKey(generateJournalKeyBytes());
    const ciphertext = await encryptJournalEntry({
      key,
      userId,
      entryId,
      source: null,
      document: sampleDocument,
    });

    // Act
    const preview = await decryptJournalEntryPreview({
      key,
      userId,
      entryId,
      ciphertext: ciphertext.bodyCiphertext,
      iv: ciphertext.bodyIv,
    });

    // Assert
    expect(preview).toMatchObject({
      ok: false,
      error: { code: errorCodes.decryptionFailed },
    });
  });
});
