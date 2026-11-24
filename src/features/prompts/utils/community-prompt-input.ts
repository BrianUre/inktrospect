import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import {
  type CommunityFieldErrorCode,
  InvalidCommunityPromptInputError,
  InvalidPromptIdError,
} from "../types/errors";
import type { CommunityPromptInputInterface } from "../types/prompt";
import { LANGUAGES } from "./language";

/** Mirror `submit_community_prompt` in the database, which has the last word. */
const COMMUNITY_PROMPT_MIN_LENGTH = 10;
const COMMUNITY_PROMPT_MAX_LENGTH = 500;

/** A prompt is one line: runs of whitespace, newlines included, become one space. Same as the database. */
function normalizePromptContent(content: string): string {
  return content.replace(/\s+/g, " ").trim();
}

const fieldError = (code: CommunityFieldErrorCode): { error: string } => ({
  error: code,
});

const communityPromptInputSchema = z.object({
  content: z
    .string(fieldError("CONTENT_TOO_SHORT"))
    .transform(normalizePromptContent)
    .pipe(
      z
        .string()
        .min(COMMUNITY_PROMPT_MIN_LENGTH, fieldError("CONTENT_TOO_SHORT"))
        .max(COMMUNITY_PROMPT_MAX_LENGTH, fieldError("CONTENT_TOO_LONG")),
    ),
  language: z.enum(LANGUAGES, fieldError("LANGUAGE_REQUIRED")),
  // Form fields arrive as strings; an empty one coerces to 0 and fails.
  categoryId: z.coerce
    .number(fieldError("CATEGORY_REQUIRED"))
    .int(fieldError("CATEGORY_REQUIRED"))
    .positive(fieldError("CATEGORY_REQUIRED")),
  // An unchecked checkbox isn't sent at all.
  isAnonymous: z.preprocess((value) => value === "on", z.boolean()),
});

function isFieldErrorCode(value: unknown): value is CommunityFieldErrorCode {
  return (
    value === "CONTENT_TOO_SHORT" ||
    value === "CONTENT_TOO_LONG" ||
    value === "LANGUAGE_REQUIRED" ||
    value === "CATEGORY_REQUIRED"
  );
}

function parseCommunityPromptInput(
  raw: unknown,
): Result<CommunityPromptInputInterface, InvalidCommunityPromptInputError> {
  const parsed = communityPromptInputSchema.safeParse(raw);

  if (parsed.success) {
    return ok(parsed.data);
  }

  const { fieldErrors } = z.flattenError(parsed.error);
  const firstErrors = Object.fromEntries(
    Object.entries(fieldErrors).flatMap(([field, messages]) => {
      const code = messages?.[0];

      return isFieldErrorCode(code) ? [[field, code]] : [];
    }),
  );

  return err(new InvalidCommunityPromptInputError(firstErrors));
}

const promptIdSchema = z.number().int().positive();

function parsePromptId(raw: unknown): Result<number, InvalidPromptIdError> {
  const parsed = promptIdSchema.safeParse(raw);

  return parsed.success ? ok(parsed.data) : err(new InvalidPromptIdError());
}

export {
  COMMUNITY_PROMPT_MAX_LENGTH,
  COMMUNITY_PROMPT_MIN_LENGTH,
  normalizePromptContent,
  parseCommunityPromptInput,
  parsePromptId,
};
