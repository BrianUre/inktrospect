import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidPromptShapeError } from "../types/errors";
import type { CommunityPromptInterface } from "../types/prompt";
import { promptCardSchema } from "./parse-prompt-card";

const communityPromptRowSchema = z.object({
  card: promptCardSchema,
  vote_count: z.number().int().nonnegative(),
  has_voted: z.boolean(),
  is_mine: z.boolean(),
  is_anonymous: z.boolean(),
  author_name: z.string().nullable(),
});

/** Validates the rows returned by the `get_collection_prompts` SQL function. One bad row fails the page. */
function parseCommunityPrompts(
  rows: unknown[],
): Result<CommunityPromptInterface[], InvalidPromptShapeError> {
  const parsed = z.array(communityPromptRowSchema).safeParse(rows);

  if (!parsed.success) {
    return err(new InvalidPromptShapeError(parsed.error.message));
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

export { parseCommunityPrompts };
