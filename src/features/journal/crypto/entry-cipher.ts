import type { Result } from "@/types/result";

import type {
  DecryptionFailedError,
  InvalidEntryPayloadError,
} from "../types/errors";
import type {
  JournalDocument,
  JournalEntryBodyInterface,
  JournalEntryCiphertextInterface,
  JournalEntryPreviewInterface,
  JournalEntrySource,
} from "../types/journal";
import {
  buildJournalEntryPayload,
  parseJournalEntryBody,
  parseJournalEntryPreview,
} from "../utils/journal-entry-payload";
import { decrypt, encrypt } from "./aes-gcm";
import { utf8Decode, utf8Encode } from "./encoding";

type EntryPart = "preview" | "body";

interface EntryBindingInterface {
  userId: string;
  entryId: string;
}

/** Each ciphertext opens only as the part it is, of the entry it belongs to, for its owner. */
function entryAssociatedData(
  { userId, entryId }: EntryBindingInterface,
  part: EntryPart,
): string {
  return `inktrospect:journal-entry:v1:${userId}:${entryId}:${part}`;
}

interface EncryptEntryOptions extends EntryBindingInterface {
  key: CryptoKey;
  source: JournalEntrySource | null;
  document: JournalDocument;
}

async function encryptJournalEntry({
  key,
  userId,
  entryId,
  source,
  document,
}: EncryptEntryOptions): Promise<JournalEntryCiphertextInterface> {
  const payload = buildJournalEntryPayload({ source, document });
  const binding = { userId, entryId };

  const [preview, body] = await Promise.all([
    encrypt({
      key,
      plaintext: utf8Encode(JSON.stringify(payload.preview)),
      associatedData: entryAssociatedData(binding, "preview"),
    }),
    encrypt({
      key,
      plaintext: utf8Encode(JSON.stringify(payload.body)),
      associatedData: entryAssociatedData(binding, "body"),
    }),
  ]);

  return {
    previewCiphertext: preview.ciphertext,
    previewIv: preview.iv,
    bodyCiphertext: body.ciphertext,
    bodyIv: body.iv,
  };
}

interface DecryptPartOptions extends EntryBindingInterface {
  key: CryptoKey;
  ciphertext: string;
  iv: string;
}

type EntryReadError = DecryptionFailedError | InvalidEntryPayloadError;

async function decryptJournalEntryPreview({
  key,
  userId,
  entryId,
  ciphertext,
  iv,
}: DecryptPartOptions): Promise<
  Result<JournalEntryPreviewInterface, EntryReadError>
> {
  const plaintext = await decrypt({
    key,
    ciphertext,
    iv,
    associatedData: entryAssociatedData({ userId, entryId }, "preview"),
  });

  if (!plaintext.ok) {
    return plaintext;
  }

  return parseJournalEntryPreview(utf8Decode(plaintext.value));
}

async function decryptJournalEntryBody({
  key,
  userId,
  entryId,
  ciphertext,
  iv,
}: DecryptPartOptions): Promise<
  Result<JournalEntryBodyInterface, EntryReadError>
> {
  const plaintext = await decrypt({
    key,
    ciphertext,
    iv,
    associatedData: entryAssociatedData({ userId, entryId }, "body"),
  });

  if (!plaintext.ok) {
    return plaintext;
  }

  return parseJournalEntryBody(utf8Decode(plaintext.value));
}

export {
  decryptJournalEntryBody,
  decryptJournalEntryPreview,
  encryptJournalEntry,
};
