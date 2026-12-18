import type { DataAccessError } from "@/data-access/data-access-error";

import type { CredentialsActionErrorInterface } from "../types/account";
import {
  CredentialsRefusedError,
  CredentialsRequestError,
  EmailNotConfirmedError,
  TooManyAttemptsError,
  WrongCredentialsError,
  type CredentialsFailure,
} from "../types/errors";

/**
 * What a refused sign-up, sign-in or password change means to the user.
 * Called by the credentials Server Actions.
 * @param error The data-access failure.
 * @returns The account error to report.
 */
function toCredentialsFailure(error: DataAccessError): CredentialsFailure {
  switch (error.kind) {
    case "invalid-credentials":
      return new WrongCredentialsError();
    case "email-not-confirmed":
      return new EmailNotConfirmedError();
    case "invalid-input":
      return new CredentialsRefusedError();
    case "rate-limited":
      return new TooManyAttemptsError();
    default:
      return new CredentialsRequestError(error.message);
  }
}

/**
 * The plain object a Server Action can send back to its form (class instances
 * don't cross that boundary). Called by the credentials Server Actions.
 * @param failure The account error.
 * @returns Its code, its message for the user and any field errors.
 */
function toCredentialsActionError(
  failure: CredentialsFailure,
): CredentialsActionErrorInterface {
  return {
    code: failure.code,
    message: failure.userMessage,
    fieldErrors: "fieldErrors" in failure ? failure.fieldErrors : {},
  };
}

export { toCredentialsActionError, toCredentialsFailure };
