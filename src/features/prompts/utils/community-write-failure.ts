import {
  CommunityRateLimitError,
  CommunityWriteError,
  type CommunityWriteFailure,
  DuplicatePromptError,
  InvalidCommunityPromptInputError,
  PromptUnavailableError,
} from "../types/errors";

interface DatabaseErrorInterface {
  code: string;
  message: string;
}

/** SQLSTATEs raised by the community functions and triggers in the collections migration. */
const INVALID_INPUT_CODE = "IN422";
const DUPLICATE_CODE = "IN409";
const RATE_LIMITED_CODE = "IN429";

/**
 * RLS refusing a vote or report (the prompt is hidden, the reader's own, or one
 * of ours), and a foreign key finding no prompt (deleted meanwhile).
 */
const UNAVAILABLE_CODES = new Set(["42501", "23503"]);

function toCommunityWriteFailure({
  code,
  message,
}: DatabaseErrorInterface): CommunityWriteFailure {
  if (code === INVALID_INPUT_CODE) {
    return new InvalidCommunityPromptInputError({});
  }

  if (code === DUPLICATE_CODE) {
    return new DuplicatePromptError();
  }

  if (code === RATE_LIMITED_CODE) {
    return new CommunityRateLimitError();
  }

  if (UNAVAILABLE_CODES.has(code)) {
    return new PromptUnavailableError();
  }

  return new CommunityWriteError(message);
}

/** PostgreSQL's unique violation: the vote or report is already there, which is what was asked for. */
const ALREADY_DONE_CODE = "23505";

function isAlreadyDone({ code }: DatabaseErrorInterface): boolean {
  return code === ALREADY_DONE_CODE;
}

export { isAlreadyDone, toCommunityWriteFailure };
