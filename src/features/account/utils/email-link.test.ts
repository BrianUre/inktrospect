import { describe, expect, it } from "vitest";

import { emailLink } from "../fixtures/account-fixtures";
import {
  resolveEmailLinkDestination,
  resolveEmailLinkType,
} from "./email-link";

describe("resolveEmailLinkType", () => {
  it("resolving the confirmation and password types returns them", () => {
    // Act
    const results = [
      resolveEmailLinkType(emailLink.confirmationType),
      resolveEmailLinkType(emailLink.recoveryType),
    ];

    // Assert
    expect(results).toEqual([
      emailLink.confirmationType,
      emailLink.recoveryType,
    ]);
  });

  it("resolving a type we never send returns null", () => {
    // Act
    const results = [
      resolveEmailLinkType(emailLink.unknownType),
      resolveEmailLinkType(null),
    ];

    // Assert
    expect(results).toEqual([null, null]);
  });
});

describe("resolveEmailLinkDestination", () => {
  it("a confirmation link lands on the path of its own-site URL", () => {
    // Act
    const result = resolveEmailLinkDestination("email", {
      next: emailLink.next,
      origin: emailLink.origin,
    });

    // Assert
    expect(result).toBe(emailLink.nextPath);
  });

  it("a confirmation link pointing at another site lands on the default page", () => {
    // Act
    const result = resolveEmailLinkDestination("email", {
      next: emailLink.nextOnAnotherSite,
      origin: emailLink.origin,
    });

    // Assert
    expect(result).toBe(emailLink.defaultPath);
  });

  it("a confirmation link without a full URL lands on the default page", () => {
    // Act
    const results = [
      resolveEmailLinkDestination("email", {
        next: emailLink.nextAsPath,
        origin: emailLink.origin,
      }),
      resolveEmailLinkDestination("email", {
        next: null,
        origin: emailLink.origin,
      }),
    ];

    // Assert
    expect(results).toEqual([emailLink.defaultPath, emailLink.defaultPath]);
  });

  it("a password link lands on the new-password page whatever it carries", () => {
    // Act
    const result = resolveEmailLinkDestination("recovery", {
      next: emailLink.next,
      origin: emailLink.origin,
    });

    // Assert
    expect(result).toBe(emailLink.newPasswordPath);
  });
});
