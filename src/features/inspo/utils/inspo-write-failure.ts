import type { DataAccessError } from "@/data-access/data-access-error";

import {
  InspoBacklogFullError,
  InspoIdeaNotFoundError,
  InspoIdeaSaveError,
  InspoRateLimitError,
  type InspoWriteFailure,
} from "../types/errors";

/**
 * What a refused idea write means to the user. Called by the Inspo Server Actions.
 * @param error The data-access failure.
 * @returns The Inspo error to report.
 */
function toInspoWriteFailure(error: DataAccessError): InspoWriteFailure {
  switch (error.kind) {
    case "rate-limited":
      return new InspoRateLimitError();
    case "limit-reached":
      return new InspoBacklogFullError();
    // Under RLS, a missing idea or someone else's.
    case "not-found":
      return new InspoIdeaNotFoundError();
    default:
      return new InspoIdeaSaveError(error.message);
  }
}

export { toInspoWriteFailure };
