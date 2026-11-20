import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidInspoIdeaIdError } from "../types/errors";

// Not `z.coerce`: `Number()` would also accept values like `["42"]` or `true`.
const inspoIdeaIdSchema = z.union([
  z.int().positive(),
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number),
]);

/** Server Action arguments come from the client, so an id is checked like any other input. */
function parseInspoIdeaId(
  raw: unknown,
): Result<number, InvalidInspoIdeaIdError> {
  const parsed = inspoIdeaIdSchema.safeParse(raw);

  if (!parsed.success) {
    return err(new InvalidInspoIdeaIdError());
  }

  return ok(parsed.data);
}

export { parseInspoIdeaId };
