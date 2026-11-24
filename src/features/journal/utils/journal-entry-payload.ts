import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidEntryPayloadError } from "../types/errors";
import type {
  JournalDocument,
  JournalEntryBodyInterface,
  JournalEntryPreviewInterface,
  JournalEntrySource,
} from "../types/journal";
import {
  countWords,
  createExcerpt,
  extractDocumentText,
} from "./journal-document-text";

/** A prompt is a sentence or two; the cap keeps a preview well inside its database limit. */
const SOURCE_TEXT_MAX_LENGTH = 600;

const sourceSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("prompt"),
    promptId: z.int().positive(),
    text: z.string().min(1).max(SOURCE_TEXT_MAX_LENGTH),
    language: z.enum(["en", "es", "fr"]),
  }),
  z.object({
    type: z.literal("inspo"),
    ideaId: z.int().positive(),
    text: z.string().min(1).max(SOURCE_TEXT_MAX_LENGTH),
  }),
]);

const documentSchema = z.record(z.string(), z.unknown());

const journalEntryBodySchema = z.object({
  version: z.literal(1),
  source: sourceSchema.nullable(),
  document: documentSchema,
});

const journalEntryPreviewSchema = z.object({
  version: z.literal(1),
  source: sourceSchema.nullable(),
  excerpt: z.string(),
  wordCount: z.int().nonnegative(),
});

/** Keeps the copied prompt or idea text inside the cap the schema enforces when reading back. */
function clampSource(
  source: JournalEntrySource | null,
): JournalEntrySource | null {
  if (source === null) {
    return null;
  }

  return { ...source, text: source.text.slice(0, SOURCE_TEXT_MAX_LENGTH) };
}

interface BuildPayloadOptions {
  source: JournalEntrySource | null;
  document: JournalDocument;
}

interface JournalEntryPayloadInterface {
  preview: JournalEntryPreviewInterface;
  body: JournalEntryBodyInterface;
}

/** What gets saved (and, in a private journal, encrypted) for an entry: the full body, and a small preview derived from it. */
function buildJournalEntryPayload({
  source,
  document,
}: BuildPayloadOptions): JournalEntryPayloadInterface {
  const text = extractDocumentText(document);
  const clampedSource = clampSource(source);

  return {
    preview: {
      version: 1,
      source: clampedSource,
      excerpt: createExcerpt(text),
      wordCount: countWords(text),
    },
    body: { version: 1, source: clampedSource, document },
  };
}

function parseJson(json: string): Result<unknown, InvalidEntryPayloadError> {
  try {
    return ok(JSON.parse(json));
  } catch {
    return err(new InvalidEntryPayloadError("Not JSON"));
  }
}

function parseWith<T>(
  schema: z.ZodType<T>,
  raw: unknown,
): Result<T, InvalidEntryPayloadError> {
  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    return err(new InvalidEntryPayloadError(parsed.error.message));
  }

  return ok(parsed.data);
}

/** A body as stored in the plain form, or decoded from JSON. */
function parseJournalEntryBodyValue(
  raw: unknown,
): Result<JournalEntryBodyInterface, InvalidEntryPayloadError> {
  return parseWith(journalEntryBodySchema, raw);
}

/** A preview as stored in the plain form, or decoded from JSON. */
function parseJournalEntryPreviewValue(
  raw: unknown,
): Result<JournalEntryPreviewInterface, InvalidEntryPayloadError> {
  return parseWith(journalEntryPreviewSchema, raw);
}

/** A decrypted body. */
function parseJournalEntryBody(
  json: string,
): Result<JournalEntryBodyInterface, InvalidEntryPayloadError> {
  const raw = parseJson(json);

  return raw.ok ? parseJournalEntryBodyValue(raw.value) : raw;
}

/** A decrypted preview. */
function parseJournalEntryPreview(
  json: string,
): Result<JournalEntryPreviewInterface, InvalidEntryPayloadError> {
  const raw = parseJson(json);

  return raw.ok ? parseJournalEntryPreviewValue(raw.value) : raw;
}

/** A source from outside the ciphertext (the new-entry URL fragment), or `null` when it isn't one. */
function parseJournalEntrySource(raw: unknown): JournalEntrySource | null {
  const parsed = sourceSchema.safeParse(raw);

  return parsed.success ? parsed.data : null;
}

export {
  buildJournalEntryPayload,
  journalEntryBodySchema,
  journalEntryPreviewSchema,
  parseJournalEntryBody,
  parseJournalEntryBodyValue,
  parseJournalEntryPreview,
  parseJournalEntryPreviewValue,
  parseJournalEntrySource,
  SOURCE_TEXT_MAX_LENGTH,
};
