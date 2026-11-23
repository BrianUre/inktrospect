import type { Database } from "@/types/database";
import type { Result } from "@/types/result";

type JournalKeyKind = Database["public"]["Enums"]["journal_key_kind"];

type JournalLanguage = Database["public"]["Enums"]["language"];

/** Argon2id cost parameters, stored with the passphrase slot so they can be raised later. */
interface Argon2ParamsInterface {
  /** KiB. */
  memorySize: number;
  iterations: number;
  parallelism: number;
}

/** One way to unlock the journal: the journal key, wrapped with a key only that method can derive. */
interface JournalKeySlotInterface {
  id: string;
  kind: JournalKeyKind;
  wrappedKey: string;
  iv: string;
  salt: string;
  kdfParams: Argon2ParamsInterface | null;
  credentialId: string | null;
  label: string | null;
  createdAt: string;
}

/** A slot as the browser builds it, before the database gives it an id. */
type NewJournalKeySlotInterface = Omit<
  JournalKeySlotInterface,
  "id" | "createdAt"
>;

/** What an entry answers, copied into the entry so it survives the prompt or idea changing. */
type JournalEntrySource =
  | {
      type: "prompt";
      promptId: number;
      text: string;
      language: JournalLanguage;
    }
  | { type: "inspo"; ideaId: number; text: string };

/** Tiptap's document JSON. Only the editor interprets it. */
type JournalDocument = Record<string, unknown>;

/** The decrypted body of an entry. */
interface JournalEntryBodyInterface {
  version: 1;
  source: JournalEntrySource | null;
  document: JournalDocument;
}

/** The decrypted preview of an entry: just enough for the list. */
interface JournalEntryPreviewInterface {
  version: 1;
  source: JournalEntrySource | null;
  excerpt: string;
  wordCount: number;
}

/** An entry as stored: ciphertext plus the timestamps the database keeps in the clear. */
interface EncryptedJournalEntryInterface {
  id: string;
  previewCiphertext: string;
  previewIv: string;
  createdAt: string;
  updatedAt: string;
}

interface EncryptedJournalEntryBodyInterface extends EncryptedJournalEntryInterface {
  bodyCiphertext: string;
  bodyIv: string;
}

/** The four ciphertext columns an entry write sends. */
interface JournalEntryCiphertextInterface {
  previewCiphertext: string;
  previewIv: string;
  bodyCiphertext: string;
  bodyIv: string;
}

/** A decrypted entry ready for the list. */
interface JournalEntryListItemInterface {
  id: string;
  createdAt: string;
  updatedAt: string;
  preview: JournalEntryPreviewInterface | null;
}

/** How a Server Action reports failure to the client. */
interface JournalActionFailureInterface {
  code: string;
  message: string;
}

/** Server Actions return plain data: error classes don't survive the trip to the client. */
type JournalActionResult<T> = Result<T, JournalActionFailureInterface>;

export type {
  Argon2ParamsInterface,
  EncryptedJournalEntryBodyInterface,
  EncryptedJournalEntryInterface,
  JournalActionFailureInterface,
  JournalActionResult,
  JournalDocument,
  JournalEntryBodyInterface,
  JournalEntryCiphertextInterface,
  JournalEntryListItemInterface,
  JournalEntryPreviewInterface,
  JournalEntrySource,
  JournalKeyKind,
  JournalKeySlotInterface,
  JournalLanguage,
  NewJournalKeySlotInterface,
};
