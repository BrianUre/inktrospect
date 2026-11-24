import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidPromptShapeError } from "../types/errors";
import type { PromptInterface } from "../types/prompt";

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

/** Validates the JSON built by the `prompt_card` SQL function. */
function parsePromptCard(
  raw: unknown,
): Result<PromptInterface, InvalidPromptShapeError> {
  const parsed = promptCardSchema.safeParse(raw);

  if (!parsed.success) {
    return err(new InvalidPromptShapeError(parsed.error.message));
  }

  return ok(parsed.data);
}

function parsePromptCards(
  rows: unknown[],
): Result<PromptInterface[], InvalidPromptShapeError> {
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

export { parsePromptCard, parsePromptCards, promptCardSchema };
