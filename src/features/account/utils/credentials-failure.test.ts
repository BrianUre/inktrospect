import { describe, expect, it } from "vitest";

import { DataAccessError } from "@/data-access/data-access-error";

import { credentialsFailure } from "../fixtures/credentials-failure-fixtures";
import {
  InvalidCredentialsInputError,
  WrongCredentialsError,
} from "../types/errors";
import {
  toCredentialsActionError,
  toCredentialsFailure,
} from "./credentials-failure";

describe("toCredentialsFailure", () => {
  it("a refused email and password become a wrong-credentials error", () => {
    // Act
    const failure = toCredentialsFailure(
      new DataAccessError("invalid-credentials", credentialsFailure.cause),
    );

    // Assert
    expect(failure.code).toBe(credentialsFailure.code.wrongCredentials);
  });

  it("an unconfirmed email becomes an email-not-confirmed error", () => {
    // Act
    const failure = toCredentialsFailure(
      new DataAccessError("email-not-confirmed", credentialsFailure.cause),
    );

    // Assert
    expect(failure.code).toBe(credentialsFailure.code.emailNotConfirmed);
  });

  it("a refused password becomes a credentials-refused error", () => {
    // Act
    const failure = toCredentialsFailure(
      new DataAccessError("invalid-input", credentialsFailure.cause),
    );

    // Assert
    expect(failure.code).toBe(credentialsFailure.code.refused);
  });

  it("a rate limit becomes a too-many-attempts error", () => {
    // Act
    const failure = toCredentialsFailure(
      new DataAccessError("rate-limited", credentialsFailure.cause),
    );

    // Assert
    expect(failure.code).toBe(credentialsFailure.code.tooManyAttempts);
  });

  it("any other failure becomes a request error that keeps the cause", () => {
    // Act
    const failure = toCredentialsFailure(
      new DataAccessError("unknown", credentialsFailure.cause),
    );

    // Assert
    expect(failure).toMatchObject({
      code: credentialsFailure.code.requestFailed,
      cause: credentialsFailure.cause,
    });
  });
});

describe("toCredentialsActionError", () => {
  it("an input error keeps its field errors", () => {
    // Act
    const error = toCredentialsActionError(
      new InvalidCredentialsInputError(credentialsFailure.fieldErrors),
    );

    // Assert
    expect(error.fieldErrors).toEqual(credentialsFailure.fieldErrors);
  });

  it("an error without fields has a message and no field errors", () => {
    // Act
    const error = toCredentialsActionError(new WrongCredentialsError());

    // Assert
    expect(error).toMatchObject({
      message: expect.any(String),
      fieldErrors: {},
    });
  });
});
