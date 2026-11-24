import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidJournalInputError } from "../types/errors";
import type {
  Argon2ParamsInterface,
  EncryptedJournalEntryWriteInterface,
  JournalEntryWriteInterface,
  NewJournalKeySlotInterface,
} from "../types/journal";
import {
  journalEntryBodySchema,
  journalEntryPreviewSchema,
} from "./journal-entry-payload";

/**
 * The server can't read what a private journal sends, so validation there is
 * about shape: base64 of the right lengths, mirroring the checks in the
 * journal migration. Plain entries are checked against the payload schema.
 * Both get caps that keep a request inside the Server Action body limit.
 */

/** A 12-byte AES-GCM nonce. */
const ivSchema = z.string().regex(/^[A-Za-z0-9+/]{16}$/);

/** Any base64 string. */
const base64Pattern = /^[A-Za-z0-9+/]*={0,2}$/;

/** Under Next.js's 1 MB Server Action limit, with room for the rest of the request. */
const BODY_CIPHERTEXT_MAX_LENGTH = 900_000;

/**
 * A plain body, as UTF-8 JSON. Smaller than the ciphertext cap so that an
 * entry written in a standard journal still fits once it's encrypted (base64
 * adds a third).
 */
const PLAIN_BODY_MAX_BYTES = 600_000;

/** Mirrors `journal_entries_preview_size`, with room for how Postgres spaces JSON. */
const PLAIN_PREVIEW_MAX_BYTES = 7000;

/** Mirrors `journal_entries_preview_length`. */
const PREVIEW_CIPHERTEXT_MAX_LENGTH = 8000;

/** The smallest AES-GCM ciphertext: an empty plaintext still carries a 16-byte tag. */
const CIPHERTEXT_MIN_LENGTH = 24;

const entryIdSchema = z.uuid();

const entryCiphertextSchema = z.object({
  previewCiphertext: z
    .string()
    .min(CIPHERTEXT_MIN_LENGTH)
    .max(PREVIEW_CIPHERTEXT_MAX_LENGTH)
    .regex(base64Pattern),
  previewIv: ivSchema,
  bodyCiphertext: z
    .string()
    .min(CIPHERTEXT_MIN_LENGTH)
    .max(BODY_CIPHERTEXT_MAX_LENGTH)
    .regex(base64Pattern),
  bodyIv: ivSchema,
});

function jsonByteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

const plainEntryWriteSchema = z.object({
  form: z.literal("plain"),
  id: entryIdSchema,
  preview: journalEntryPreviewSchema.refine(
    (preview) => jsonByteLength(preview) <= PLAIN_PREVIEW_MAX_BYTES,
  ),
  body: journalEntryBodySchema.refine(
    (body) => jsonByteLength(body) <= PLAIN_BODY_MAX_BYTES,
  ),
});

const encryptedEntryWriteSchema = entryCiphertextSchema.extend({
  form: z.literal("encrypted"),
  id: entryIdSchema,
  /** The recovery slot id of the journal whose key encrypted this entry. */
  vaultId: z.uuid(),
});

const entryWriteSchema = z.discriminatedUnion("form", [
  plainEntryWriteSchema,
  encryptedEntryWriteSchema,
]);

/** Bounded so a slot can't make every unlock take minutes or exhaust a phone's memory. */
const argon2ParamsSchema = z.object({
  memorySize: z.int().min(19_456).max(262_144),
  iterations: z.int().min(1).max(10),
  parallelism: z.int().min(1).max(4),
});

const slotBaseSchema = z.object({
  /** The journal key plus its GCM tag: 48 bytes. */
  wrappedKey: z.string().regex(/^[A-Za-z0-9+/]{64}$/),
  iv: ivSchema,
  /** 16 to 32 bytes. */
  salt: z.string().regex(/^[A-Za-z0-9+/]{22,43}={0,2}$/),
});

const recoverySlotSchema = slotBaseSchema.extend({
  kind: z.literal("recovery"),
  kdfParams: z.null(),
  credentialId: z.null(),
  label: z.null(),
});

const passphraseSlotSchema = slotBaseSchema.extend({
  kind: z.literal("passphrase"),
  kdfParams: argon2ParamsSchema,
  credentialId: z.null(),
  label: z.null(),
});

const passkeySlotSchema = slotBaseSchema.extend({
  kind: z.literal("passkey"),
  kdfParams: z.null(),
  credentialId: z.string().regex(/^[A-Za-z0-9_-]{16,1400}$/),
  label: z.string().trim().min(1).max(60),
});

/** A new journal: its recovery key and one everyday way to unlock it. */
const vaultSchema = z.tuple([
  recoverySlotSchema,
  z.discriminatedUnion("kind", [passphraseSlotSchema, passkeySlotSchema]),
]);

/** Added later: another passkey, or a passphrase. The recovery key only ever gets replaced. */
const addedSlotSchema = z.discriminatedUnion("kind", [
  passphraseSlotSchema,
  passkeySlotSchema,
]);

/** Replaced in place: a new passphrase, or a new recovery key. */
const replacedSlotSchema = z.discriminatedUnion("kind", [
  recoverySlotSchema,
  passphraseSlotSchema,
]);

function toResult<T>(
  parsed: z.ZodSafeParseResult<T>,
): Result<T, InvalidJournalInputError> {
  if (!parsed.success) {
    return err(new InvalidJournalInputError(parsed.error.message));
  }

  return ok(parsed.data);
}

function parseJournalId(
  raw: unknown,
): Result<string, InvalidJournalInputError> {
  return toResult(entryIdSchema.safeParse(raw));
}

function parseJournalEntryWrite(
  raw: unknown,
): Result<JournalEntryWriteInterface, InvalidJournalInputError> {
  return toResult(entryWriteSchema.safeParse(raw));
}

function parseEncryptedJournalEntryWrite(
  raw: unknown,
): Result<EncryptedJournalEntryWriteInterface, InvalidJournalInputError> {
  return toResult(encryptedEntryWriteSchema.safeParse(raw));
}

/** Whether a write is past the caps above: checked in the browser, to say so instead of failing. */
function isJournalEntryWriteTooLarge(
  write: JournalEntryWriteInterface,
): boolean {
  if (write.form === "encrypted") {
    return write.bodyCiphertext.length > BODY_CIPHERTEXT_MAX_LENGTH;
  }

  return jsonByteLength(write.body) > PLAIN_BODY_MAX_BYTES;
}

function parseJournalVaultInput(
  raw: unknown,
): Result<
  [NewJournalKeySlotInterface, NewJournalKeySlotInterface],
  InvalidJournalInputError
> {
  return toResult(vaultSchema.safeParse(raw));
}

function parseAddedJournalKeyInput(
  raw: unknown,
): Result<NewJournalKeySlotInterface, InvalidJournalInputError> {
  return toResult(addedSlotSchema.safeParse(raw));
}

function parseReplacedJournalKeyInput(
  raw: unknown,
): Result<NewJournalKeySlotInterface, InvalidJournalInputError> {
  return toResult(replacedSlotSchema.safeParse(raw));
}

/** The database hands `kdf_params` back as untyped JSON. */
function parseArgon2Params(raw: unknown): Argon2ParamsInterface | null {
  const parsed = argon2ParamsSchema.safeParse(raw);

  return parsed.success ? parsed.data : null;
}

export {
  isJournalEntryWriteTooLarge,
  parseAddedJournalKeyInput,
  parseArgon2Params,
  parseEncryptedJournalEntryWrite,
  parseJournalId,
  parseJournalEntryWrite,
  parseJournalVaultInput,
  parseReplacedJournalKeyInput,
};
