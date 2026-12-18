import { describe, expect, it } from "vitest";

import { toDataAccessError } from "./data-access-error";
import { clientErrors, errorKinds } from "./fixtures/data-access-fixtures";

describe("toDataAccessError", () => {
  it("a rate-limit SQLSTATE becomes a rate-limited error", () => {
    // Act
    const error = toDataAccessError(clientErrors.rateLimited);

    // Assert
    expect(error.kind).toBe(errorKinds.rateLimited);
  });

  it("a limit SQLSTATE becomes a limit-reached error", () => {
    // Act
    const error = toDataAccessError(clientErrors.limitReached);

    // Assert
    expect(error.kind).toBe(errorKinds.limitReached);
  });

  it("a conflict SQLSTATE becomes a conflict error", () => {
    // Act
    const error = toDataAccessError(clientErrors.conflict);

    // Assert
    expect(error.kind).toBe(errorKinds.conflict);
  });

  it("an invalid-input SQLSTATE becomes an invalid-input error", () => {
    // Act
    const error = toDataAccessError(clientErrors.invalidInput);

    // Assert
    expect(error.kind).toBe(errorKinds.invalidInput);
  });

  it("a unique violation becomes an already-exists error", () => {
    // Act
    const error = toDataAccessError(clientErrors.uniqueViolation);

    // Assert
    expect(error.kind).toBe(errorKinds.alreadyExists);
  });

  it("a row-level security refusal becomes a forbidden error", () => {
    // Act
    const error = toDataAccessError(clientErrors.refusedByPolicy);

    // Assert
    expect(error.kind).toBe(errorKinds.forbidden);
  });

  it("a foreign key finding no row becomes a missing-reference error", () => {
    // Act
    const error = toDataAccessError(clientErrors.missingReference);

    // Assert
    expect(error.kind).toBe(errorKinds.missingReference);
  });

  it("a single-row request matching nothing becomes a not-found error", () => {
    // Act
    const error = toDataAccessError(clientErrors.noRow);

    // Assert
    expect(error.kind).toBe(errorKinds.notFound);
  });

  it("a refused email and password become an invalid-credentials error", () => {
    // Act
    const error = toDataAccessError(clientErrors.wrongPassword);

    // Assert
    expect(error.kind).toBe(errorKinds.invalidCredentials);
  });

  it("a sign-in before confirming the email becomes an email-not-confirmed error", () => {
    // Act
    const error = toDataAccessError(clientErrors.unconfirmedEmail);

    // Assert
    expect(error.kind).toBe(errorKinds.emailNotConfirmed);
  });

  it("the auth service's email limit becomes a rate-limited error", () => {
    // Act
    const error = toDataAccessError(clientErrors.tooManyEmails);

    // Assert
    expect(error.kind).toBe(errorKinds.rateLimited);
  });

  it("an unrecognised SQLSTATE becomes an unknown error", () => {
    // Act
    const error = toDataAccessError(clientErrors.connectionFailure);

    // Assert
    expect(error.kind).toBe(errorKinds.unknown);
  });

  it("an error without a code becomes an unknown error", () => {
    // Act
    const error = toDataAccessError(clientErrors.withoutCode);

    // Assert
    expect(error.kind).toBe(errorKinds.unknown);
  });

  it("converting an error keeps its message for the logs", () => {
    // Act
    const error = toDataAccessError(clientErrors.connectionFailure);

    // Assert
    expect(error.message).toBe(clientErrors.connectionFailure.message);
  });
});
