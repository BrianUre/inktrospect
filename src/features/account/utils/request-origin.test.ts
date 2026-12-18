import { describe, expect, it } from "vitest";

import { requestOrigin } from "../fixtures/account-fixtures";
import { resolveRequestOrigin } from "./request-origin";

describe("resolveRequestOrigin", () => {
  it("a request with a Host header resolves to that host", () => {
    // Setup
    const headers = new Headers({ host: requestOrigin.host });

    // Act
    const origin = resolveRequestOrigin(headers, requestOrigin.serverOrigin);

    // Assert
    expect(origin).toBe(requestOrigin.originOfHost);
  });

  it("a request behind a proxy resolves to the forwarded host and protocol", () => {
    // Setup
    const headers = new Headers({
      host: requestOrigin.host,
      "x-forwarded-host": requestOrigin.forwardedHost,
      "x-forwarded-proto": requestOrigin.forwardedProtocol,
    });

    // Act
    const origin = resolveRequestOrigin(headers, requestOrigin.serverOrigin);

    // Assert
    expect(origin).toBe(requestOrigin.originOfForwardedHost);
  });

  it("a request without a host resolves to the server's own origin", () => {
    // Act
    const origin = resolveRequestOrigin(
      new Headers(),
      requestOrigin.serverOrigin,
    );

    // Assert
    expect(origin).toBe(requestOrigin.serverOrigin);
  });
});
