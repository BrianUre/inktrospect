import { describe, expect, it } from "vitest";

import {
  passphrase,
  shortPassphrase,
  wrongPassphrase,
} from "../fixtures/journal-fixtures";
import { checkNewPassphrase } from "./new-passphrase";

describe("checkNewPassphrase", () => {
  it("choosing a long passphrase typed the same twice accepts it", () => {
    // Act
    const checked = checkNewPassphrase({
      passphrase,
      confirmation: passphrase,
    });

    // Assert
    expect(checked).toEqual({ ok: true, value: passphrase });
  });

  it("choosing a short passphrase flags the passphrase field", () => {
    // Act
    const checked = checkNewPassphrase({
      passphrase: shortPassphrase,
      confirmation: shortPassphrase,
    });

    // Assert
    expect(checked).toMatchObject({
      ok: false,
      error: { field: "passphrase" },
    });
  });

  it("typing a different confirmation flags the confirmation field", () => {
    // Act
    const checked = checkNewPassphrase({
      passphrase,
      confirmation: wrongPassphrase,
    });

    // Assert
    expect(checked).toMatchObject({
      ok: false,
      error: { field: "confirmation" },
    });
  });
});
