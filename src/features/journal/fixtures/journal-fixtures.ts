import { DataAccessError } from "@/data-access/data-access-error";

import type {
  Argon2ParamsInterface,
  JournalDocument,
  JournalEntrySource,
  NewJournalKeySlotInterface,
} from "../types/journal";

const userId = "7f9c2b8e-3a41-4d6b-9e0f-1c2d3e4f5a6b";
const otherUserId = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const entryId = "5d6e7f80-91a2-4b3c-8d4e-5f6a7b8c9d0e";
const otherEntryId = "1e2f3a4b-5c6d-4e7f-8a9b-0c1d2e3f4a5b";

const passphrase = "the quiet lighthouse keeps counting waves";
const wrongPassphrase = "the loud lighthouse keeps counting waves";

/** Argon2id at its minimum cost, so tests don't spend a second per derivation. */
const fastArgon2Params: Argon2ParamsInterface = {
  memorySize: 1024,
  iterations: 1,
  parallelism: 1,
};

/** 20 bytes and the Crockford base32 groups they format to. */
const recoveryKeyBytes = Uint8Array.from([
  0, 68, 50, 20, 199, 66, 84, 182, 53, 207, 132, 101, 58, 86, 215, 198, 117,
  190, 119, 223,
]);
const formattedRecoveryKey = "0123-4567-89AB-CDEF-GHJK-MNPQ-RSTV-WXYZ";
/** The same key as a user might type it: lower case, spaces, and look-alike letters. */
const sloppyRecoveryKey = " o123 4567 89ab cdef ghjk mnpq rstv wxyz ";
const tooShortRecoveryKey = "0123-4567-89AB";
const invalidCharacterRecoveryKey = "0123-4567-89AB-CDEF-GHJK-MNPQ-RSTV-WXYU";

const promptSource: JournalEntrySource = {
  type: "prompt",
  promptId: 42,
  text: "What would you do if you knew you couldn't fail?",
  language: "en",
};

const inspoSource: JournalEntrySource = {
  type: "inspo",
  ideaId: 7,
  text: "What Mom said on Sunday",
};

const documentFirstParagraph = "Today I finally said no.";
const documentSecondParagraph = "It felt strange, then good.";
const documentListItem = "Call Ana";

/** A Tiptap document with a heading, two paragraphs, a hard break and a list. */
const sampleDocument: JournalDocument = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Sunday" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Today I finally ", marks: [{ type: "bold" }] },
        { type: "text", text: "said no." },
        { type: "hardBreak" },
        { type: "text", text: documentSecondParagraph },
      ],
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: documentListItem }],
            },
          ],
        },
      ],
    },
  ],
};

/** `sampleDocument` as plain text, one line per block. */
const sampleDocumentText = `Sunday\n${documentFirstParagraph}\n${documentSecondParagraph}\n${documentListItem}`;
const sampleDocumentWordCount = 13;

const emptyDocument: JournalDocument = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

/** Longer than an excerpt, made of short words so the cut lands on a word boundary. */
const longText = "word ".repeat(100).trim();

const validIv = "AAECAwQFBgcICQoL";
const validCiphertext = "c2VhbGVkLWNpcGhlcnRleHQtd2l0aC10YWc=";
const validWrappedKey = "A".repeat(64);
const validSalt = "AAECAwQFBgcICQoLDA0ODw==";
const validCredentialId = "Y3JlZGVudGlhbC1pZC0xMjM0NQ";

/** The recovery slot id naming a private journal. */
const vaultId = "9b8a7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d";

/** An entry write from a private journal. */
const encryptedEntryWrite = {
  form: "encrypted" as const,
  id: entryId,
  vaultId,
  previewCiphertext: validCiphertext,
  previewIv: validIv,
  bodyCiphertext: validCiphertext,
  bodyIv: validIv,
};

/** The same entry from a standard journal. */
const plainEntryWrite = {
  form: "plain" as const,
  id: entryId,
  preview: {
    version: 1 as const,
    source: promptSource,
    excerpt: documentFirstParagraph,
    wordCount: 5,
  },
  body: { version: 1 as const, source: promptSource, document: sampleDocument },
};

/** One paragraph of 700,000 characters: past the plain body cap, under the database's. */
const oversizedDocument: JournalDocument = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [{ type: "text", text: "a".repeat(700_000) }],
    },
  ],
};

const recoverySlotInput: NewJournalKeySlotInterface = {
  kind: "recovery",
  wrappedKey: validWrappedKey,
  iv: validIv,
  salt: validSalt,
  kdfParams: null,
  credentialId: null,
  label: null,
};

const passkeySlotInput: NewJournalKeySlotInterface = {
  kind: "passkey",
  wrappedKey: validWrappedKey,
  iv: validIv,
  salt: validSalt,
  kdfParams: null,
  credentialId: validCredentialId,
  label: "iPhone",
};

const passphraseSlotInput: NewJournalKeySlotInterface = {
  kind: "passphrase",
  wrappedKey: validWrappedKey,
  iv: validIv,
  salt: validSalt,
  kdfParams: { memorySize: 65536, iterations: 3, parallelism: 1 },
  credentialId: null,
  label: null,
};

const notBase64 = "not base64!";

const shortPassphrase = "too short";

const userAgents = {
  iPhone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  unknown: "SomeBot/1.0",
};
const iPhonePasskeyLabel = "iPhone passkey";
const fallbackPasskeyLabel = "Passkey";

const promptFragment = `#${new URLSearchParams({
  prompt: "42",
  lang: "es",
  text: "¿Qué harías si supieras que no puedes fallar?",
}).toString()}`;
const promptFragmentSource = {
  type: "prompt",
  promptId: 42,
  text: "¿Qué harías si supieras que no puedes fallar?",
  language: "es",
};
const inspoFragment = `#${new URLSearchParams({ inspo: "7", text: "What Mom said on Sunday" }).toString()}`;
const inspoFragmentSource = {
  type: "inspo",
  ideaId: 7,
  text: "What Mom said on Sunday",
};
const fragmentWithoutText = "#prompt=42&lang=en";
const malformedFragment = "#prompt=42abc&inspo=0&text=Hello";

const errorCodes = {
  decryptionFailed: "DECRYPTION_FAILED",
  invalidRecoveryKey: "INVALID_RECOVERY_KEY",
  invalidPayload: "INVALID_ENTRY_PAYLOAD",
  invalidInput: "INVALID_JOURNAL_INPUT",
  rateLimited: "JOURNAL_RATE_LIMITED",
  limitReached: "JOURNAL_LIMIT_REACHED",
  notFound: "JOURNAL_NOT_FOUND",
  journalChanged: "JOURNAL_CHANGED",
  saveFailed: "JOURNAL_SAVE_FAILED",
} as const;

const databaseErrors = {
  rateLimited: new DataAccessError(
    "rate-limited",
    "Too many entries added in the last minute",
  ),
  limitReached: new DataAccessError("limit-reached", "The journal is full"),
  noJournal: new DataAccessError("conflict", "The journal has no recovery key"),
  noRow: new DataAccessError(
    "not-found",
    "JSON object requested, multiple (or no) rows returned",
  ),
  other: new DataAccessError("unknown", "new row violates check constraint"),
};

export {
  databaseErrors,
  fallbackPasskeyLabel,
  fragmentWithoutText,
  inspoFragment,
  inspoFragmentSource,
  iPhonePasskeyLabel,
  malformedFragment,
  promptFragment,
  promptFragmentSource,
  shortPassphrase,
  userAgents,
  documentFirstParagraph,
  emptyDocument,
  encryptedEntryWrite,
  entryId,
  errorCodes,
  fastArgon2Params,
  formattedRecoveryKey,
  inspoSource,
  invalidCharacterRecoveryKey,
  longText,
  notBase64,
  otherEntryId,
  otherUserId,
  oversizedDocument,
  passkeySlotInput,
  passphrase,
  passphraseSlotInput,
  plainEntryWrite,
  promptSource,
  recoveryKeyBytes,
  recoverySlotInput,
  sampleDocument,
  sampleDocumentText,
  sampleDocumentWordCount,
  sloppyRecoveryKey,
  tooShortRecoveryKey,
  userId,
  vaultId,
  wrongPassphrase,
};
