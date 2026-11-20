class InspoFetchError {
  readonly code = "INSPO_FETCH_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't load your ideas right now. Please try again.";
  }
}

class InvalidInspoIdeaInputError {
  readonly code = "INVALID_INSPO_IDEA_INPUT" as const;

  constructor(public readonly fieldErrors: Partial<Record<string, string>>) {}

  get userMessage(): string {
    return "Please check the highlighted fields.";
  }
}

class InvalidInspoIdeaIdError {
  readonly code = "INVALID_INSPO_IDEA_ID" as const;

  get userMessage(): string {
    return "We couldn't find that idea. Please refresh the page.";
  }
}

class NotSignedInError {
  readonly code = "NOT_SIGNED_IN" as const;

  get userMessage(): string {
    return "Your session has ended. Please sign in again.";
  }
}

class InspoIdeaNotFoundError {
  readonly code = "INSPO_IDEA_NOT_FOUND" as const;

  get userMessage(): string {
    return "This idea no longer exists. Please refresh the page.";
  }
}

class InspoRateLimitError {
  readonly code = "INSPO_RATE_LIMITED" as const;

  get userMessage(): string {
    return "You're adding ideas very quickly. Wait a minute and try again.";
  }
}

class InspoBacklogFullError {
  readonly code = "INSPO_BACKLOG_FULL" as const;

  get userMessage(): string {
    return "Your backlog is full. Delete some done ideas to make room.";
  }
}

class InspoIdeaSaveError {
  readonly code = "INSPO_IDEA_SAVE_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't save your idea. Please try again.";
  }
}

/** What a failed database write turns into. */
type InspoWriteFailure =
  | InspoIdeaNotFoundError
  | InspoRateLimitError
  | InspoBacklogFullError
  | InspoIdeaSaveError;

/** Everything a Server Action can fail with. */
type InspoActionError =
  | InvalidInspoIdeaInputError
  | InvalidInspoIdeaIdError
  | NotSignedInError
  | InspoWriteFailure;

export {
  InspoBacklogFullError,
  InspoFetchError,
  InspoIdeaNotFoundError,
  InspoIdeaSaveError,
  InspoRateLimitError,
  InvalidInspoIdeaIdError,
  InvalidInspoIdeaInputError,
  NotSignedInError,
};
export type { InspoActionError, InspoWriteFailure };
