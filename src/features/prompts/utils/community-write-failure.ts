import type { DataAccessError } from "@/data-access/data-access-error";

import {
  CommunityRateLimitError,
  CommunityWriteError,
  type CommunityWriteFailure,
  DuplicatePromptError,
  InvalidCommunityPromptInputError,
  PromptUnavailableError,
} from "../types/errors";

/**
 * What a refused community write means to the reader. Called by the
 * community Server Actions.
 * @param error The data-access failure.
 * @returns The community error to report.
 */
function toCommunityWriteFailure(
  error: DataAccessError,
): CommunityWriteFailure {
  switch (error.kind) {
    case "invalid-input":
      return new InvalidCommunityPromptInputError({});
    // The only conflict a community write raises is a duplicate prompt.
    case "conflict":
      return new DuplicatePromptError();
    case "rate-limited":
      return new CommunityRateLimitError();
    // RLS refusing a vote or report (the prompt is hidden, the reader's own,
    // or one of ours), or the prompt deleted meanwhile.
    case "forbidden":
    case "missing-reference":
      return new PromptUnavailableError();
    default:
      return new CommunityWriteError(error.message);
  }
}

/**
 * Whether a refused vote or report was already there, which is what was
 * asked for. Called by the vote and report Server Actions.
 * @param error The data-access failure.
 */
function isAlreadyDone(error: DataAccessError): boolean {
  return error.kind === "already-exists";
}

export { isAlreadyDone, toCommunityWriteFailure };
