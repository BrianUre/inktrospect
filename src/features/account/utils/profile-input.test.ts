import { describe, expect, it } from "vitest";

import {
  displayName,
  profileFieldErrorKey,
} from "../fixtures/account-fixtures";
import { InvalidProfileInputError } from "../types/errors";
import { parseProfileInput } from "./profile-input";

describe("parseProfileInput", () => {
  it("parsing a padded name returns it trimmed", () => {
    // Act
    const result = parseProfileInput({ displayName: displayName.padded });

    // Assert
    expect(result).toEqual({
      ok: true,
      value: { displayName: displayName.valid },
    });
  });

  it("parsing a blank name rejects it with a field error", () => {
    // Act
    const result = parseProfileInput({ displayName: displayName.blank });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: new InvalidProfileInputError({}).code,
        fieldErrors: { [profileFieldErrorKey]: expect.any(String) },
      },
    });
  });

  it("parsing a name over the length limit rejects it", () => {
    // Act
    const result = parseProfileInput({ displayName: displayName.tooLong });

    // Assert
    expect(result.ok).toBe(false);
  });
});
