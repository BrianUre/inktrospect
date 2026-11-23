import { err, type Result } from "@/types/result";

import type { JournalActionError } from "../types/errors";
import type { JournalActionFailureInterface } from "../types/journal";

/** Flattens a typed error into the plain shape a Server Action can return. */
function toJournalActionFailure(
  error: JournalActionError,
): Result<never, JournalActionFailureInterface> {
  return err({ code: error.code, message: error.userMessage });
}

export { toJournalActionFailure };
