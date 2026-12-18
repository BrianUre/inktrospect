import { describe, expect, it } from "vitest";

import {
  credentials,
  credentialsFieldErrorKey,
  displayName,
} from "../fixtures/account-fixtures";
import {
  parseEmailInput,
  parseNewPasswordInput,
  parseSignInInput,
  parseSignUpInput,
} from "./credentials-input";

describe("parseSignUpInput", () => {
  it("parsing a padded name and a mixed-case email returns them cleaned up", () => {
    // Act
    const result = parseSignUpInput({
      displayName: displayName.padded,
      email: credentials.emailAsTyped,
      password: credentials.password,
    });

    // Assert
    expect(result).toEqual({
      ok: true,
      value: {
        displayName: displayName.valid,
        email: credentials.email,
        password: credentials.password,
      },
    });
  });

  it("parsing a blank name rejects it with a field error", () => {
    // Act
    const result = parseSignUpInput({
      displayName: displayName.blank,
      email: credentials.email,
      password: credentials.password,
    });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        fieldErrors: {
          [credentialsFieldErrorKey.displayName]: expect.any(String),
        },
      },
    });
  });

  it("parsing a password under the minimum length rejects it with a field error", () => {
    // Act
    const result = parseSignUpInput({
      displayName: displayName.valid,
      email: credentials.email,
      password: credentials.shortPassword,
    });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        fieldErrors: {
          [credentialsFieldErrorKey.password]: expect.any(String),
        },
      },
    });
  });

  it("parsing a password over the maximum length rejects it", () => {
    // Act
    const result = parseSignUpInput({
      displayName: displayName.valid,
      email: credentials.email,
      password: credentials.tooLongPassword,
    });

    // Assert
    expect(result.ok).toBe(false);
  });
});

describe("parseSignInInput", () => {
  it("parsing a password shorter than today's minimum accepts it", () => {
    // Act
    const result = parseSignInInput({
      email: credentials.email,
      password: credentials.shortPassword,
    });

    // Assert
    expect(result.ok).toBe(true);
  });

  it("parsing an empty password rejects it with a field error", () => {
    // Act
    const result = parseSignInInput({
      email: credentials.email,
      password: credentials.blankPassword,
    });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        fieldErrors: {
          [credentialsFieldErrorKey.password]: expect.any(String),
        },
      },
    });
  });
});

describe("parseEmailInput", () => {
  it("parsing a mixed-case email returns it trimmed and lower-cased", () => {
    // Act
    const result = parseEmailInput({ email: credentials.emailAsTyped });

    // Assert
    expect(result).toEqual({ ok: true, value: { email: credentials.email } });
  });

  it("parsing something that isn't an email rejects it with a field error", () => {
    // Act
    const result = parseEmailInput({ email: credentials.notAnEmail });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        fieldErrors: { [credentialsFieldErrorKey.email]: expect.any(String) },
      },
    });
  });
});

describe("parseNewPasswordInput", () => {
  it("parsing two matching passwords returns the password", () => {
    // Act
    const result = parseNewPasswordInput({
      password: credentials.password,
      confirmPassword: credentials.password,
    });

    // Assert
    expect(result).toEqual({
      ok: true,
      value: { password: credentials.password },
    });
  });

  it("parsing two different passwords rejects the repeated one", () => {
    // Act
    const result = parseNewPasswordInput({
      password: credentials.password,
      confirmPassword: credentials.otherPassword,
    });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        fieldErrors: {
          [credentialsFieldErrorKey.confirmPassword]: expect.any(String),
        },
      },
    });
  });
});
