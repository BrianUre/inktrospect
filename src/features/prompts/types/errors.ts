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
