// Crypto ----------------------------------------------------------------------

/** A wrong key, a wrong passphrase, or ciphertext that was changed. AES-GCM can't tell them apart. */
class DecryptionFailedError {
  readonly code = "DECRYPTION_FAILED" as const;

  get userMessage(): string {
    return "That didn't unlock your journal. Please check it and try again.";
  }
}

class InvalidRecoveryKeyError {
  readonly code = "INVALID_RECOVERY_KEY" as const;

  get userMessage(): string {
    return "That doesn't look like a recovery key. It has 32 letters and numbers.";
  }
}

class InvalidEntryPayloadError {
  readonly code = "INVALID_ENTRY_PAYLOAD" as const;

  constructor(public readonly issues: string) {}

  get userMessage(): string {
    return "This entry couldn't be read.";
  }
}

class PasskeyUnavailableError {
  readonly code = "PASSKEY_UNAVAILABLE" as const;

  get userMessage(): string {
    return "This browser can't unlock your journal with a passkey. Use your passphrase or recovery key instead.";
  }
}

class PasskeyCancelledError {
  readonly code = "PASSKEY_CANCELLED" as const;

  get userMessage(): string {
    return "The passkey request was cancelled.";
  }
}

/** The authenticator made a passkey but doesn't support the PRF extension, so it can't hold a key. */
class PasskeyPrfUnsupportedError {
  readonly code = "PASSKEY_PRF_UNSUPPORTED" as const;

  get userMessage(): string {
    return "This passkey can't protect your journal. Try a different passkey provider, or use a passphrase.";
  }
}

// Reads -----------------------------------------------------------------------

class JournalFetchError {
  readonly code = "JOURNAL_FETCH_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't load your journal right now. Please try again.";
  }
}

// Server Actions --------------------------------------------------------------

class InvalidJournalInputError {
  readonly code = "INVALID_JOURNAL_INPUT" as const;

  constructor(public readonly issues: string) {}

  get userMessage(): string {
    return "Something went wrong preparing your data. Please refresh the page and try again.";
  }
}

class NotSignedInError {
  readonly code = "NOT_SIGNED_IN" as const;

  get userMessage(): string {
    return "Your session has ended. Please sign in again.";
  }
}

class JournalAlreadySetUpError {
  readonly code = "JOURNAL_ALREADY_SET_UP" as const;

  get userMessage(): string {
    return "Your journal is already set up. Refresh the page to unlock it.";
  }
}

/** The journal was reset (or set up again) elsewhere since this page loaded. */
class JournalChangedError {
  readonly code = "JOURNAL_CHANGED" as const;

  get userMessage(): string {
    return "Your journal changed on another device. Refresh the page and try again.";
  }
}

class JournalNotFoundError {
  readonly code = "JOURNAL_NOT_FOUND" as const;

  get userMessage(): string {
    return "That no longer exists. Please refresh the page.";
  }
}

class JournalRateLimitError {
  readonly code = "JOURNAL_RATE_LIMITED" as const;

  get userMessage(): string {
    return "You're creating entries very quickly. Wait a minute and try again.";
  }
}

class JournalLimitReachedError {
  readonly code = "JOURNAL_LIMIT_REACHED" as const;

  get userMessage(): string {
    return "You've reached the limit for this. Remove something to make room.";
  }
}

class JournalSaveError {
  readonly code = "JOURNAL_SAVE_FAILED" as const;

  constructor(public readonly cause: string) {}

  get userMessage(): string {
    return "We couldn't save that. Please try again.";
  }
}

/** What a failed database write turns into. */
type JournalWriteFailure =
  | JournalAlreadySetUpError
  | JournalChangedError
  | JournalNotFoundError
  | JournalRateLimitError
  | JournalLimitReachedError
  | JournalSaveError;

/** Everything a Server Action can fail with. */
type JournalActionError =
  InvalidJournalInputError | NotSignedInError | JournalWriteFailure;

export {
  DecryptionFailedError,
  InvalidEntryPayloadError,
  InvalidJournalInputError,
  InvalidRecoveryKeyError,
  JournalAlreadySetUpError,
  JournalChangedError,
  JournalFetchError,
  JournalLimitReachedError,
  JournalNotFoundError,
  JournalRateLimitError,
  JournalSaveError,
  NotSignedInError,
  PasskeyCancelledError,
  PasskeyPrfUnsupportedError,
  PasskeyUnavailableError,
};
export type { JournalActionError, JournalWriteFailure };
