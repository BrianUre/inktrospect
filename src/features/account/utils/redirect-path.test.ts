import { describe, expect, it } from "vitest";

import {
  sameOriginPath,
  unsafeRedirectValues,
} from "../fixtures/account-fixtures";
import { DEFAULT_REDIRECT_PATH, resolveRedirectPath } from "./redirect-path";

describe("resolveRedirectPath", () => {
  it("resolving a same-origin path keeps it", () => {
    // Act
    const result = resolveRedirectPath(sameOriginPath);

    // Assert
    expect(result).toBe(sameOriginPath);
  });

  it("resolving an off-site or malformed destination falls back to the default", () => {
    // Act
    const results = unsafeRedirectValues.map(resolveRedirectPath);

    // Assert
    expect(new Set(results)).toEqual(new Set([DEFAULT_REDIRECT_PATH]));
  });
});
