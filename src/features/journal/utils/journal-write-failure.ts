import type { DataAccessError } from "@/data-access/data-access-error";

import {
  JournalChangedError,
  JournalLimitReachedError,
  JournalNotFoundError,
  JournalRateLimitError,
  JournalSaveError,
  type JournalWriteFailure,
} from "../types/errors";

/**
 * What a refused journal write means to the user. Called by the journal
 * Server Actions.
 * @param error The data-access failure.
 * @returns The journal error to report.
 */
function toJournalWriteFailure(error: DataAccessError): JournalWriteFailure {
  switch (error.kind) {
    case "rate-limited":
      return new JournalRateLimitError();
    case "limit-reached":
      return new JournalLimitReachedError();
    // The journal was made private or reset since the page loaded.
    case "conflict":
      return new JournalChangedError();
    // Under RLS, a missing row or someone else's.
    case "not-found":
      return new JournalNotFoundError();
    default:
      return new JournalSaveError(error.message);
  }
}

export { toJournalWriteFailure };
