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

class InvalidCredentialsInputError {
  readonly code = "INVALID_CREDENTIALS_INPUT" as const;

  constructor(public readonly fieldErrors: Partial<Record<string, string>>) {}

  get userMessage(): string {
    return "Please check the highlighted fields.";
  }
}

class WrongCredentialsError {
  readonly code = "WRONG_CREDENTIALS" as const;

  get userMessage(): string {
    return "That email and password don't match.";
  }
}

class EmailNotConfirmedError {
  readonly code = "EMAIL_NOT_CONFIRMED" as const;

  get userMessage(): string {
    return "Confirm your email first: open the link we sent you, or sign up again to get a new one.";
  }
}

/** The auth service refused the address or the password (too weak, or unchanged). */
class CredentialsRefusedError {
  readonly code = "CREDENTIALS_REFUSED" as const;

  get userMessage(): string {
    return "We can't accept that email or password. Try a different one.";
  }
}

class TooManyAttemptsError {
  readonly code = "TOO_MANY_ATTEMPTS" as const;

  get userMessage(): string {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
}

/** The session an emailed password link opened is gone. */
class PasswordLinkExpiredError {
  readonly code = "PASSWORD_LINK_EXPIRED" as const;

  get userMessage(): string {
    return "This link has expired. Ask for a new one.";
  }
}

class CredentialsRequestError {
  readonly code = "CREDENTIALS_REQUEST_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "Something went wrong. Please try again.";
  }
}

type CredentialsFailure =
  | InvalidCredentialsInputError
  | WrongCredentialsError
  | EmailNotConfirmedError
  | CredentialsRefusedError
  | TooManyAttemptsError
  | PasswordLinkExpiredError
  | CredentialsRequestError;

type ProfileUpdateFailure =
  InvalidProfileInputError | NotSignedInError | ProfileUpdateError;

export {
  CredentialsRefusedError,
  CredentialsRequestError,
  EmailNotConfirmedError,
  InvalidCredentialsInputError,
  InvalidProfileInputError,
  NotSignedInError,
  PasswordLinkExpiredError,
  ProfileUpdateError,
  TooManyAttemptsError,
  WrongCredentialsError,
};
export type { CredentialsFailure, ProfileUpdateFailure };
