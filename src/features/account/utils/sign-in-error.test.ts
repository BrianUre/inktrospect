import { describe, expect, it } from "vitest";

import { signInErrorCode } from "../fixtures/account-fixtures";
import { resolveSignInErrorMessage } from "./sign-in-error";

describe("resolveSignInErrorMessage", () => {
  it("resolving a known error code returns a message", () => {
    // Act
    const result = resolveSignInErrorMessage(signInErrorCode.known);

    // Assert
    expect(result).toEqual(expect.any(String));
  });

  it("resolving an unknown or inherited code returns null", () => {
    // Act
    const results = [
      resolveSignInErrorMessage(signInErrorCode.unknown),
      resolveSignInErrorMessage(signInErrorCode.inheritedProperty),
    ];

    // Assert
    expect(results).toEqual([null, null]);
  });
});
