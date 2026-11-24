import { err, type Result } from "@/types/result";

import type { CommunityActionError } from "../types/errors";
import type { CommunityActionFailureInterface } from "../types/prompt";

/** Flattens a typed error into the plain shape a Server Action can return. */
function toCommunityActionFailure(
  error: CommunityActionError,
): Result<never, CommunityActionFailureInterface> {
  return err({
    code: error.code,
    fieldErrors: "fieldErrors" in error ? error.fieldErrors : {},
  });
}

export { toCommunityActionFailure };
