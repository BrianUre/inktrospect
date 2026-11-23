import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidJournalInputError } from "../types/errors";
import type {
  Argon2ParamsInterface,
  JournalEntryCiphertextInterface,
  NewJournalKeySlotInterface,
} from "../types/journal";

/**
 * The server can't read anything the journal sends, so validation is about
 * shape: base64 of the right lengths, mirroring the checks in the journal
 * migration, plus caps that keep a request inside the Server Action body limit.
 */

/** A 12-byte AES-GCM nonce. */
const ivSchema = z.string().regex(/^[A-Za-z0-9+/]{16}$/);

/** Any base64 string. */
const base64Pattern = /^[A-Za-z0-9+/]*={0,2}$/;

/** Under Next.js's 1 MB Server Action limit, with room for the rest of the request. */
const BODY_CIPHERTEXT_MAX_LENGTH = 900_000;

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

const entryInputSchema = entryCiphertextSchema.extend({ id: entryIdSchema });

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

function parseJournalEntryInput(
  raw: unknown,
): Result<
  JournalEntryCiphertextInterface & { id: string },
  InvalidJournalInputError
> {
  return toResult(entryInputSchema.safeParse(raw));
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
  BODY_CIPHERTEXT_MAX_LENGTH,
  parseAddedJournalKeyInput,
  parseArgon2Params,
  parseJournalId,
  parseJournalEntryInput,
  parseJournalVaultInput,
  parseReplacedJournalKeyInput,
};
