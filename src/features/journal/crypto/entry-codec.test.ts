import { describe, expect, it } from "vitest";

import {
  entryId,
  errorCodes,
  promptSource,
  sampleDocument,
  userId,
  vaultId,
} from "../fixtures/journal-fixtures";
import type {
  JournalAccessInterface,
  JournalEntryBodyInterface,
  JournalEntryPreviewInterface,
  StoredEntryPart,
} from "../types/journal";
import { importAesKey } from "./aes-gcm";
import {
  prepareEntryWrite,
  readEntryBody,
  readEntryPreview,
} from "./entry-codec";
import { generateJournalKeyBytes } from "./journal-key";

const standardAccess: JournalAccessInterface = { mode: "standard", userId };

async function createPrivateAccess(): Promise<JournalAccessInterface> {
  const key = await importAesKey(generateJournalKeyBytes());

  return { mode: "private", userId, vaultId, key };
}

/** A write as the database would hand it back. */
function toStoredParts(write: Awaited<ReturnType<typeof prepareEntryWrite>>): {
  preview: StoredEntryPart<JournalEntryPreviewInterface>;
  body: StoredEntryPart<JournalEntryBodyInterface>;
} {
  if (write.form === "plain") {
    return {
      preview: { form: "plain", value: write.preview },
      body: { form: "plain", value: write.body },
    };
  }

  return {
    preview: {
      form: "encrypted",
      ciphertext: write.previewCiphertext,
      iv: write.previewIv,
    },
    body: {
      form: "encrypted",
      ciphertext: write.bodyCiphertext,
      iv: write.bodyIv,
    },
  };
}

describe("prepareEntryWrite", () => {
  it("preparing a write in a standard journal produces the plain entry", async () => {
    // Act
    const write = await prepareEntryWrite({
      access: standardAccess,
      entryId,
      source: promptSource,
      document: sampleDocument,
    });

    // Assert
    expect(write).toMatchObject({
      form: "plain",
      id: entryId,
      body: { version: 1, source: promptSource, document: sampleDocument },
    });
  });

  it("preparing a write in a private journal produces ciphertext naming the journal", async () => {
    // Setup
    const access = await createPrivateAccess();

    // Act
    const write = await prepareEntryWrite({
      access,
      entryId,
      source: promptSource,
      document: sampleDocument,
    });

    // Assert
    expect(write).toMatchObject({ form: "encrypted", id: entryId, vaultId });
    expect(JSON.stringify(write)).not.toContain(promptSource.text);
  });
});

describe("reading entries", () => {
  it("reading back an entry written in a private journal returns what was written", async () => {
    // Setup
    const access = await createPrivateAccess();
    const parts = toStoredParts(
      await prepareEntryWrite({
        access,
        entryId,
        source: promptSource,
        document: sampleDocument,
      }),
    );

    // Act
    const body = await readEntryBody({ access, entryId, part: parts.body });
    const preview = await readEntryPreview({
      access,
      entryId,
      part: parts.preview,
    });

    // Assert
    expect(body).toEqual({
      ok: true,
      value: { version: 1, source: promptSource, document: sampleDocument },
    });
    expect(preview).toMatchObject({
      ok: true,
      value: { source: promptSource },
    });
  });

  it("reading a plain entry in a private journal returns it, so entries from before going private still open", async () => {
    // Setup
    const access = await createPrivateAccess();
    const parts = toStoredParts(
      await prepareEntryWrite({
        access: standardAccess,
        entryId,
        source: null,
        document: sampleDocument,
      }),
    );

    // Act
    const body = await readEntryBody({ access, entryId, part: parts.body });

    // Assert
    expect(body).toMatchObject({
      ok: true,
      value: { document: sampleDocument },
    });
  });

  it("reading an encrypted entry in a standard journal fails, since there's no key", async () => {
    // Setup
    const parts = toStoredParts(
      await prepareEntryWrite({
        access: await createPrivateAccess(),
        entryId,
        source: null,
        document: sampleDocument,
      }),
    );

    // Act
    const body = await readEntryBody({
      access: standardAccess,
      entryId,
      part: parts.body,
    });

    // Assert
    expect(body).toMatchObject({
      ok: false,
      error: { code: errorCodes.decryptionFailed },
    });
  });

  it("reading a plain part that didn't match the payload schema fails", async () => {
    // Act
    const preview = await readEntryPreview({
      access: standardAccess,
      entryId,
      part: { form: "plain", value: null },
    });

    // Assert
    expect(preview).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidPayload },
    });
  });
});
