import {
  InspoBacklogFullError,
  InspoIdeaNotFoundError,
  InspoIdeaSaveError,
  InspoRateLimitError,
  type InspoWriteFailure,
} from "../types/errors";

interface DatabaseErrorInterface {
  code: string;
  message: string;
}

/** SQLSTATEs raised by `enforce_inspo_idea_limits` in the inspo migration. */
const RATE_LIMITED_CODE = "IN429";
const BACKLOG_FULL_CODE = "IN413";

/** PostgREST's code for `.single()` matching no row: under RLS, a missing or someone else's idea. */
const NO_ROW_CODE = "PGRST116";

function toInspoWriteFailure({
  code,
  message,
}: DatabaseErrorInterface): InspoWriteFailure {
  if (code === RATE_LIMITED_CODE) {
    return new InspoRateLimitError();
  }

  if (code === BACKLOG_FULL_CODE) {
    return new InspoBacklogFullError();
  }

  if (code === NO_ROW_CODE) {
    return new InspoIdeaNotFoundError();
  }

  return new InspoIdeaSaveError(message);
}

export { toInspoWriteFailure };
