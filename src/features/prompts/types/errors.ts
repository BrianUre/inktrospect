class PromptFetchError {
  readonly code = "PROMPT_FETCH_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't load prompts right now. Please try again.";
  }
}

class InvalidPromptShapeError {
  readonly code = "INVALID_PROMPT_SHAPE" as const;

  constructor(public readonly issues: string) {}

  get userMessage(): string {
    return "Some prompts couldn't be displayed.";
  }
}

type PromptError = PromptFetchError | InvalidPromptShapeError;

export { InvalidPromptShapeError, PromptFetchError };
export type { PromptError };

/** Why a field of the share form was rejected; the form shows it in the page's language. */
type CommunityFieldErrorCode =
  | "CONTENT_TOO_SHORT"
  | "CONTENT_TOO_LONG"
  | "LANGUAGE_REQUIRED"
  | "CATEGORY_REQUIRED";

class InvalidCommunityPromptInputError {
  readonly code = "INVALID_COMMUNITY_PROMPT_INPUT" as const;

  constructor(
    public readonly fieldErrors: Partial<
      Record<string, CommunityFieldErrorCode>
    >,
  ) {}

  get userMessage(): string {
    return "Please check the highlighted fields.";
  }
}

class InvalidPromptIdError {
  readonly code = "INVALID_PROMPT_ID" as const;

  get userMessage(): string {
    return "We couldn't find that prompt. Please refresh the page.";
  }
}

class NotSignedInError {
  readonly code = "NOT_SIGNED_IN" as const;

  get userMessage(): string {
    return "Your session has ended. Please sign in again.";
  }
}

class CommunityRateLimitError {
  readonly code = "COMMUNITY_RATE_LIMITED" as const;

  get userMessage(): string {
    return "You've shared or reported a lot in a short time. Please try again later.";
  }
}

class DuplicatePromptError {
  readonly code = "DUPLICATE_PROMPT" as const;

  get userMessage(): string {
    return "This prompt has already been shared.";
  }
}

/** The prompt is gone, hidden, or not one the reader may act on (their own, or one of ours). */
class PromptUnavailableError {
  readonly code = "PROMPT_UNAVAILABLE" as const;

  get userMessage(): string {
    return "This prompt is no longer available. Please refresh the page.";
  }
}

class CommunityWriteError {
  readonly code = "COMMUNITY_WRITE_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "Something went wrong. Please try again.";
  }
}

/** What a failed community write turns into. */
type CommunityWriteFailure =
  | InvalidCommunityPromptInputError
  | CommunityRateLimitError
  | DuplicatePromptError
  | PromptUnavailableError
  | CommunityWriteError;

/** Everything a community Server Action can fail with. */
type CommunityActionError =
  InvalidPromptIdError | NotSignedInError | CommunityWriteFailure;

export {
  CommunityRateLimitError,
  CommunityWriteError,
  DuplicatePromptError,
  InvalidCommunityPromptInputError,
  InvalidPromptIdError,
  NotSignedInError,
  PromptUnavailableError,
};
export type {
  CommunityActionError,
  CommunityFieldErrorCode,
  CommunityWriteFailure,
};
