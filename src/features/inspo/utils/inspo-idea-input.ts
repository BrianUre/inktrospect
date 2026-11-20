import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidInspoIdeaInputError } from "../types/errors";
import type { InspoIdeaInputInterface } from "../types/inspo";

/** Mirrors the `inspo_ideas_title_length` check in the database. */
const INSPO_TITLE_MAX_LENGTH = 120;

/** Mirrors the `inspo_ideas_description_length` check in the database. */
const INSPO_DESCRIPTION_MAX_LENGTH = 2000;

// Form fields arrive as strings; an empty description or category means "none".
const emptyToNull = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? null : value;

const inspoIdeaInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give your idea a title.")
    .max(
      INSPO_TITLE_MAX_LENGTH,
      `Use ${INSPO_TITLE_MAX_LENGTH} characters or fewer.`,
    ),
  description: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .max(
        INSPO_DESCRIPTION_MAX_LENGTH,
        `Use ${INSPO_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
      )
      .nullable(),
  ),
  categoryId: z.preprocess(
    emptyToNull,
    z.coerce
      .number()
      .int("Pick a category from the list.")
      .positive("Pick a category from the list.")
      .nullable(),
  ),
});

function parseInspoIdeaInput(
  raw: unknown,
): Result<InspoIdeaInputInterface, InvalidInspoIdeaInputError> {
  const parsed = inspoIdeaInputSchema.safeParse(raw);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    const firstErrors = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0],
      ]),
    );

    return err(new InvalidInspoIdeaInputError(firstErrors));
  }

  return ok(parsed.data);
}

export {
  INSPO_DESCRIPTION_MAX_LENGTH,
  INSPO_TITLE_MAX_LENGTH,
  parseInspoIdeaInput,
};
