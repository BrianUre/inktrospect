import { describe, expect, it } from "vitest";

import {
  displayName,
  email,
  emailInitial,
  validDisplayNameInitials,
} from "../fixtures/account-fixtures";
import { FALLBACK_INITIAL, getInitials } from "./initials";

describe("getInitials", () => {
  it("getting initials for a full name uses the first letters of its first two words", () => {
    // Act
    const result = getInitials(displayName.valid, email);

    // Assert
    expect(result).toBe(validDisplayNameInitials);
  });

  it("getting initials without a name falls back to the email", () => {
    // Act
    const result = getInitials(displayName.blank, email);

    // Assert
    expect(result).toBe(emailInitial);
  });

  it("getting initials with neither a name nor an email returns the placeholder", () => {
    // Act
    const result = getInitials(null, null);

    // Assert
    expect(result).toBe(FALLBACK_INITIAL);
  });
});
