/** Errors as the database client returns them, each with the kind it means. */
const clientErrors = {
  rateLimited: {
    code: "IN429",
    message: "Too many entries in the last minute",
  },
  limitReached: { code: "IN413", message: "The backlog is full" },
  conflict: { code: "IN409", message: "This prompt already exists" },
  invalidInput: { code: "IN422", message: "A prompt is 10 to 500 characters" },
  uniqueViolation: {
    code: "23505",
    message: "duplicate key value violates unique constraint",
  },
  refusedByPolicy: {
    code: "42501",
    message: "new row violates row-level security policy",
  },
  missingReference: {
    code: "23503",
    message: "insert or update violates foreign key constraint",
  },
  noRow: {
    code: "PGRST116",
    message: "JSON object requested, 0 rows returned",
  },
  wrongPassword: {
    code: "invalid_credentials",
    message: "Invalid login credentials",
  },
  unconfirmedEmail: {
    code: "email_not_confirmed",
    message: "Email not confirmed",
  },
  tooManyEmails: {
    code: "over_email_send_rate_limit",
    message: "email rate limit exceeded",
  },
  connectionFailure: { code: "08006", message: "connection failure" },
  withoutCode: { message: "Failed to fetch" },
};

/** The kinds those errors become. */
const errorKinds = {
  rateLimited: "rate-limited",
  limitReached: "limit-reached",
  conflict: "conflict",
  invalidInput: "invalid-input",
  alreadyExists: "already-exists",
  forbidden: "forbidden",
  missingReference: "missing-reference",
  notFound: "not-found",
  invalidCredentials: "invalid-credentials",
  emailNotConfirmed: "email-not-confirmed",
  invalidData: "invalid-data",
  unknown: "unknown",
} as const;

export { clientErrors, errorKinds };
