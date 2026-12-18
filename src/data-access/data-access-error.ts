/**
 * What went wrong in a data-access call, in words that don't depend on the
 * database provider. Features turn a kind into their own error; the store
 * that raised it says which kinds it can return.
 */
type DataAccessErrorKind =
  /** The row is missing, or under RLS belongs to someone else. */
  | "not-found"
  /** A unique constraint refused a second copy of the row. */
  | "already-exists"
  /** Row-level security refused the write. */
  | "forbidden"
  /** A foreign key found no row to point at (deleted meanwhile). */
  | "missing-reference"
  /** Our own database validation refused the input (SQLSTATE `IN422`). */
  | "invalid-input"
  /** Our own triggers found the write no longer fits the data (SQLSTATE `IN409`). */
  | "conflict"
  /** Our own triggers found too many writes in a short time (SQLSTATE `IN429`). */
  | "rate-limited"
  /** Our own triggers found a per-user total reached (SQLSTATE `IN413`). */
  | "limit-reached"
  /** The email and password don't match an account. */
  | "invalid-credentials"
  /** The password is right, but the account's email was never confirmed. */
  | "email-not-confirmed"
  /** The database answered with a shape the app doesn't recognise. */
  | "invalid-data"
  /** Anything else: a network failure, an unexpected database error. */
  | "unknown";

/** A failed data-access call. `message` is for logs, never for users. */
class DataAccessError {
  /**
   * Built by the stores in `src/data-access/`, and by tests standing in for them.
   * @param kind What went wrong, for the feature to word it.
   * @param message The underlying error's text, for logs.
   */
  constructor(
    public readonly kind: DataAccessErrorKind,
    public readonly message: string,
  ) {}
}

/** SQLSTATEs (and the client's and the auth service's own codes) mapped to the kind they mean. */
const KIND_BY_CODE: Readonly<Record<string, DataAccessErrorKind>> = {
  // Raised by the triggers and functions in `supabase/migrations/`.
  IN409: "conflict",
  IN413: "limit-reached",
  IN422: "invalid-input",
  IN429: "rate-limited",
  // PostgreSQL's own.
  "23503": "missing-reference",
  "23505": "already-exists",
  "42501": "forbidden",
  // The client's code for "a single row was asked for and none matched".
  PGRST116: "not-found",
  // The auth service's codes, for sign-up, sign-in and password changes.
  invalid_credentials: "invalid-credentials",
  email_not_confirmed: "email-not-confirmed",
  user_already_exists: "already-exists",
  weak_password: "invalid-input",
  same_password: "invalid-input",
  email_address_invalid: "invalid-input",
  over_email_send_rate_limit: "rate-limited",
  over_request_rate_limit: "rate-limited",
};

/**
 * Turns an error from the database client into a `DataAccessError`. Called by
 * every store method that talks to the database.
 * @param error The client's error: a code when the database gave one, and its text.
 * @returns The provider-neutral error.
 */
function toDataAccessError(error: {
  code?: string;
  message: string;
}): DataAccessError {
  const kind = error.code === undefined ? undefined : KIND_BY_CODE[error.code];

  return new DataAccessError(kind ?? "unknown", error.message);
}

export { DataAccessError, toDataAccessError };
export type { DataAccessErrorKind };
