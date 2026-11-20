import { err, type Result } from "@/types/result";

import type { InspoActionError } from "../types/errors";
import type { InspoActionFailureInterface } from "../types/inspo";

/** Flattens a typed error into the plain shape a Server Action can return. */
function toInspoActionFailure(
  error: InspoActionError,
): Result<never, InspoActionFailureInterface> {
  return err({
    code: error.code,
    message: error.userMessage,
    fieldErrors: "fieldErrors" in error ? error.fieldErrors : {},
  });
}

export { toInspoActionFailure };
