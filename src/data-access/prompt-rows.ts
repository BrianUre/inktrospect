import { z } from "zod";

import type {
  CommunityPromptInterface,
  PromptInterface,
} from "@/features/prompts/types/prompt";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError } from "./data-access-error";

/** The JSON built by the `prompt_card` SQL function. */
const promptCardSchema = z.object({
  id: z.number().int(),
  content: z.string().min(1),
  category: z.object({
    id: z.number().int(),
    slug: z.string(),
    name: z.string(),
  }),
  tags: z.array(z.object({ id: z.number().int(), name: z.string() })),
});

/** A row of the `get_collection_prompts` SQL function. */
const collectionPromptRowSchema = z.object({
  card: promptCardSchema,
  vote_count: z.number().int().nonnegative(),
  has_voted: z.boolean(),
  is_mine: z.boolean(),
  is_anonymous: z.boolean(),
  author_name: z.string().nullable(),
});

/**
 * Validates one prompt card. Called by `PromptStore.findDailyPrompt`.
 * @param raw The card as the database returned it.
 * @returns The prompt, or `invalid-data` when the card doesn't match.
 */
function parsePromptCard(
  raw: unknown,
): Result<PromptInterface, DataAccessError> {
  const parsed = promptCardSchema.safeParse(raw);

  if (!parsed.success) {
    return err(new DataAccessError("invalid-data", parsed.error.message));
  }

  return ok(parsed.data);
}

/**
 * Validates a batch of prompt cards. One bad card fails the batch. Called by
 * `PromptStore.dealAppPrompts`.
 * @param rows The cards as the database returned them.
 * @returns The prompts, or the first card's `invalid-data` error.
 */
function parsePromptCards(
  rows: unknown[],
): Result<PromptInterface[], DataAccessError> {
  const prompts: PromptInterface[] = [];

  for (const row of rows) {
    const parsed = parsePromptCard(row);

    if (!parsed.ok) {
      return parsed;
    }

    prompts.push(parsed.value);
  }

  return ok(prompts);
}

/**
 * Validates a batch of community rows, with their votes and authors. One bad
 * row fails the batch. Called by `CommunityPromptStore.dealCommunityPrompts`.
 * @param rows The rows as the database returned them.
 * @returns The prompts, or `invalid-data` when any row doesn't match.
 */
function parseCommunityPrompts(
  rows: unknown[],
): Result<CommunityPromptInterface[], DataAccessError> {
  const parsed = z.array(collectionPromptRowSchema).safeParse(rows);

  if (!parsed.success) {
    return err(new DataAccessError("invalid-data", parsed.error.message));
  }

  return ok(
    parsed.data.map((row) => ({
      ...row.card,
      voteCount: row.vote_count,
      hasVoted: row.has_voted,
      isMine: row.is_mine,
      isAnonymous: row.is_anonymous,
      authorName: row.author_name,
    })),
  );
}

export { parseCommunityPrompts, parsePromptCard, parsePromptCards };
