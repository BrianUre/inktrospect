import type { Result } from "@/types/result";

/** The ways to unlock a journal; matches the database's `journal_key_kind` enum. */
type JournalKeyKind = "recovery" | "passphrase" | "passkey";

/** The language of a prompt an entry answers; matches the database's `language` enum. */
type JournalLanguage = "en" | "es" | "fr";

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

/** The body of an entry: what the editor opens. */
interface JournalEntryBodyInterface {
  version: 1;
  source: JournalEntrySource | null;
  document: JournalDocument;
}

/** The preview of an entry: just enough for the list. */
interface JournalEntryPreviewInterface {
  version: 1;
  source: JournalEntrySource | null;
  excerpt: string;
  wordCount: number;
}

/** The four ciphertext columns an encrypted entry write sends. */
interface JournalEntryCiphertextInterface {
  previewCiphertext: string;
  previewIv: string;
  bodyCiphertext: string;
  bodyIv: string;
}

/**
 * One part of an entry as stored. Plain parts arrive already parsed (`null`
 * when what's stored doesn't match the payload schema); encrypted ones are
 * opened in the browser.
 */
type StoredEntryPart<T> =
  | { form: "plain"; value: T | null }
  | { form: "encrypted"; ciphertext: string; iv: string };

/** An entry as the list loads it: its preview, plus the timestamps the database keeps in the clear. */
interface StoredJournalEntryInterface {
  id: string;
  createdAt: string;
  updatedAt: string;
  preview: StoredEntryPart<JournalEntryPreviewInterface>;
}

/** An entry as the editor loads it. */
interface StoredJournalEntryWithBodyInterface extends StoredJournalEntryInterface {
  body: StoredEntryPart<JournalEntryBodyInterface>;
}

/**
 * What an entry write sends, in the form the journal's mode calls for. An
 * encrypted write names the journal its key belongs to, so the server can
 * refuse one from a journal reset since the page loaded.
 */
type JournalEntryWriteInterface =
  | {
      form: "plain";
      id: string;
      preview: JournalEntryPreviewInterface;
      body: JournalEntryBodyInterface;
    }
  | ({
      form: "encrypted";
      id: string;
      vaultId: string;
    } & JournalEntryCiphertextInterface);

/** An encrypted write: what making a journal private sends for each plain entry. */
type EncryptedJournalEntryWriteInterface = Extract<
  JournalEntryWriteInterface,
  { form: "encrypted" }
>;

/** An entry ready for the list. */
interface JournalEntryListItemInterface {
  id: string;
  createdAt: string;
  updatedAt: string;
  /** `null` when it couldn't be read (or decrypted). */
  preview: JournalEntryPreviewInterface | null;
}

/** A journal with no keys: entries are stored plain, so there's nothing to unlock. */
interface StandardJournalAccessInterface {
  mode: "standard";
  userId: string;
}

/** A private journal, unlocked in this tab. */
interface PrivateJournalAccessInterface {
  mode: "private";
  userId: string;
  /** The current journal's recovery slot id. */
  vaultId: string;
  key: CryptoKey;
}

/** An open journal: what reading and writing entries needs. */
type JournalAccessInterface =
  StandardJournalAccessInterface | PrivateJournalAccessInterface;

/** How a Server Action reports failure to the client. */
interface JournalActionFailureInterface {
  code: string;
  message: string;
}

/** Server Actions return plain data: error classes don't survive the trip to the client. */
type JournalActionResult<T> = Result<T, JournalActionFailureInterface>;

export type {
  Argon2ParamsInterface,
  EncryptedJournalEntryWriteInterface,
  JournalActionFailureInterface,
  JournalAccessInterface,
  JournalActionResult,
  JournalDocument,
  JournalEntryBodyInterface,
  JournalEntryCiphertextInterface,
  JournalEntryListItemInterface,
  JournalEntryPreviewInterface,
  JournalEntrySource,
  JournalEntryWriteInterface,
  JournalKeyKind,
  JournalKeySlotInterface,
  JournalLanguage,
  NewJournalKeySlotInterface,
  PrivateJournalAccessInterface,
  StandardJournalAccessInterface,
  StoredEntryPart,
  StoredJournalEntryInterface,
  StoredJournalEntryWithBodyInterface,
};
