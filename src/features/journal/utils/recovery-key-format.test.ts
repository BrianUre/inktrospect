import { describe, expect, it } from "vitest";

import {
  errorCodes,
  formattedRecoveryKey,
  invalidCharacterRecoveryKey,
  recoveryKeyBytes,
  sloppyRecoveryKey,
  tooShortRecoveryKey,
} from "../fixtures/journal-fixtures";
import { formatRecoveryKey, parseRecoveryKey } from "./recovery-key-format";

describe("formatRecoveryKey", () => {
  it("formatting 20 bytes writes them as 8 dashed groups of Crockford base32", () => {
    // Act
    const formatted = formatRecoveryKey(recoveryKeyBytes);

    // Assert
    expect(formatted).toBe(formattedRecoveryKey);
  });
});

describe("parseRecoveryKey", () => {
  it("parsing a formatted key returns the bytes it was made from", () => {
    // Act
    const parsed = parseRecoveryKey(formattedRecoveryKey);

    // Assert
    expect(parsed).toEqual({ ok: true, value: recoveryKeyBytes });
  });

  it("parsing a key typed in lower case with spaces and look-alike letters still returns its bytes", () => {
    // Act
    const parsed = parseRecoveryKey(sloppyRecoveryKey);

    // Assert
    expect(parsed).toEqual({ ok: true, value: recoveryKeyBytes });
  });

  it("parsing a key with characters missing rejects it", () => {
    // Act
    const parsed = parseRecoveryKey(tooShortRecoveryKey);

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidRecoveryKey },
    });
  });

  it("parsing a key with a character outside the alphabet rejects it", () => {
    // Act
    const parsed = parseRecoveryKey(invalidCharacterRecoveryKey);

    // Assert
    expect(parsed).toMatchObject({
      ok: false,
      error: { code: errorCodes.invalidRecoveryKey },
    });
  });
});
