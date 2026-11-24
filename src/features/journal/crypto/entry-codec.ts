import { err, ok, type Result } from "@/types/result";

import {
  DecryptionFailedError,
  InvalidEntryPayloadError,
} from "../types/errors";
import type {
  JournalAccessInterface,
  JournalDocument,
  JournalEntryBodyInterface,
  JournalEntryPreviewInterface,
  JournalEntrySource,
  JournalEntryWriteInterface,
  StoredEntryPart,
} from "../types/journal";
import { buildJournalEntryPayload } from "../utils/journal-entry-payload";
import {
  decryptJournalEntryBody,
  decryptJournalEntryPreview,
  encryptJournalEntry,
} from "./entry-cipher";

/**
 * Reads and writes entries in whichever form the journal uses: plain for a
 * standard journal, encrypted with the unlocked key for a private one. Reads
 * accept both forms, because a journal being made private holds both for a
 * while.
 */

type EntryReadError = DecryptionFailedError | InvalidEntryPayloadError;

interface ReadPartOptions<T> {
  access: JournalAccessInterface;
  entryId: string;
  part: StoredEntryPart<T>;
}

async function readEntryPreview({
  access,
  entryId,
  part,
}: ReadPartOptions<JournalEntryPreviewInterface>): Promise<
  Result<JournalEntryPreviewInterface, EntryReadError>
> {
  if (part.form === "plain") {
    return part.value === null
      ? err(new InvalidEntryPayloadError("Stored preview doesn't match"))
      : ok(part.value);
  }

  // An encrypted entry in a journal without keys: nothing can open it.
  if (access.mode === "standard") {
    return err(new DecryptionFailedError());
  }

  return decryptJournalEntryPreview({
    key: access.key,
    userId: access.userId,
    entryId,
    ciphertext: part.ciphertext,
    iv: part.iv,
  });
}

async function readEntryBody({
  access,
  entryId,
  part,
}: ReadPartOptions<JournalEntryBodyInterface>): Promise<
  Result<JournalEntryBodyInterface, EntryReadError>
> {
  if (part.form === "plain") {
    return part.value === null
      ? err(new InvalidEntryPayloadError("Stored body doesn't match"))
      : ok(part.value);
  }

  if (access.mode === "standard") {
    return err(new DecryptionFailedError());
  }

  return decryptJournalEntryBody({
    key: access.key,
    userId: access.userId,
    entryId,
    ciphertext: part.ciphertext,
    iv: part.iv,
  });
}

interface PrepareWriteOptions {
  access: JournalAccessInterface;
  entryId: string;
  source: JournalEntrySource | null;
  document: JournalDocument;
}

/** The write that saves this version of an entry, in the journal's form. */
async function prepareEntryWrite({
  access,
  entryId,
  source,
  document,
}: PrepareWriteOptions): Promise<JournalEntryWriteInterface> {
  if (access.mode === "standard") {
    const payload = buildJournalEntryPayload({ source, document });

    return {
      form: "plain",
      id: entryId,
      preview: payload.preview,
      body: payload.body,
    };
  }

  const ciphertext = await encryptJournalEntry({
    key: access.key,
    userId: access.userId,
    entryId,
    source,
    document,
  });

  return {
    form: "encrypted",
    id: entryId,
    vaultId: access.vaultId,
    ...ciphertext,
  };
}

export { prepareEntryWrite, readEntryBody, readEntryPreview };
