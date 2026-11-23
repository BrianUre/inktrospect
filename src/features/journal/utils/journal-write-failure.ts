import {
  JournalChangedError,
  JournalLimitReachedError,
  JournalNotFoundError,
  JournalRateLimitError,
  JournalSaveError,
  type JournalWriteFailure,
} from "../types/errors";

interface DatabaseErrorInterface {
  code: string;
  message: string;
}

/** SQLSTATEs raised by the limit triggers in the journal migration. */
const RATE_LIMITED_CODE = "IN429";
const LIMIT_REACHED_CODE = "IN413";
const NO_JOURNAL_CODE = "IN409";

/** PostgREST's code for `.single()` matching no row: under RLS, a missing row or someone else's. */
const NO_ROW_CODE = "PGRST116";

function toJournalWriteFailure({
  code,
  message,
}: DatabaseErrorInterface): JournalWriteFailure {
  if (code === RATE_LIMITED_CODE) {
    return new JournalRateLimitError();
  }

  if (code === LIMIT_REACHED_CODE) {
    return new JournalLimitReachedError();
  }

  if (code === NO_JOURNAL_CODE) {
    return new JournalChangedError();
  }

  if (code === NO_ROW_CODE) {
    return new JournalNotFoundError();
  }

  return new JournalSaveError(message);
}

export { toJournalWriteFailure };
