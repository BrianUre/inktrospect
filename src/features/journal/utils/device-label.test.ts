import { describe, expect, it } from "vitest";

import {
  fallbackPasskeyLabel,
  iPhonePasskeyLabel,
  userAgents,
} from "../fixtures/journal-fixtures";
import { describeDevice } from "./device-label";

describe("describeDevice", () => {
  it("describing an iPhone's browser names the passkey after the iPhone", () => {
    // Act
    const label = describeDevice(userAgents.iPhone);

    // Assert
    expect(label).toBe(iPhonePasskeyLabel);
  });

  it("describing an unrecognised browser falls back to a plain name", () => {
    // Act
    const label = describeDevice(userAgents.unknown);

    // Assert
    expect(label).toBe(fallbackPasskeyLabel);
  });
});
