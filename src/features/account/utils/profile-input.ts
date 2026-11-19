import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import { InvalidProfileInputError } from "../types/errors";
import type { ProfileInputInterface } from "../types/account";

/** Mirrors the `profiles_display_name_length` check in the database. */
const DISPLAY_NAME_MAX_LENGTH = 50;

const profileInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Enter a name.")
    .max(
      DISPLAY_NAME_MAX_LENGTH,
      `Use ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`,
    ),
});

function parseProfileInput(
  raw: unknown,
): Result<ProfileInputInterface, InvalidProfileInputError> {
  const parsed = profileInputSchema.safeParse(raw);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    const firstErrors = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0],
      ]),
    );

    return err(new InvalidProfileInputError(firstErrors));
  }

  return ok(parsed.data);
}

export { DISPLAY_NAME_MAX_LENGTH, parseProfileInput };
