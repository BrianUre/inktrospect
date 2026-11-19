class AccountFetchError {
  readonly code = "ACCOUNT_FETCH_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't load your account right now. Please try again.";
  }
}

class InvalidProfileInputError {
  readonly code = "INVALID_PROFILE_INPUT" as const;

  constructor(public readonly fieldErrors: Partial<Record<string, string>>) {}

  get userMessage(): string {
    return "Please check the highlighted fields.";
  }
}

class NotSignedInError {
  readonly code = "NOT_SIGNED_IN" as const;

  get userMessage(): string {
    return "Your session has ended. Please sign in again.";
  }
}

class ProfileUpdateError {
  readonly code = "PROFILE_UPDATE_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't save your profile. Please try again.";
  }
}

type ProfileUpdateFailure =
  InvalidProfileInputError | NotSignedInError | ProfileUpdateError;

export {
  AccountFetchError,
  InvalidProfileInputError,
  NotSignedInError,
  ProfileUpdateError,
};
export type { ProfileUpdateFailure };
