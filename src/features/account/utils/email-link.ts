import type { EmailLinkType } from "@/types/session";

import { DEFAULT_REDIRECT_PATH, resolveRedirectPath } from "./redirect-path";

const EMAIL_LINK_TYPES: readonly EmailLinkType[] = ["email", "recovery"];

/** Where a password link lands once it has opened a session. */
const NEW_PASSWORD_PATH = "/reset-password";

/**
 * Reads what an emailed link is for. Called by the `/auth/confirm` route.
 * @param value The link's `type` parameter.
 * @returns The type, or `null` when it isn't one we send.
 */
function resolveEmailLinkType(value: unknown): EmailLinkType | null {
  return EMAIL_LINK_TYPES.find((type) => type === value) ?? null;
}

/**
 * Where an emailed link ends up once its token is accepted. The email carries
 * a full URL (the auth service only passes those on), so only its path is
 * kept, and only when it points at this site. Called by the `/auth/confirm` route.
 * @param type What the link is for.
 * @param options The link's `next` parameter and this site's origin.
 * @returns A path on this site.
 */
function resolveEmailLinkDestination(
  type: EmailLinkType,
  { next, origin }: { next: unknown; origin: string },
): string {
  if (type === "recovery") {
    return NEW_PASSWORD_PATH;
  }

  if (typeof next !== "string" || !URL.canParse(next)) {
    return DEFAULT_REDIRECT_PATH;
  }

  const url = new URL(next);

  if (url.origin !== origin) {
    return DEFAULT_REDIRECT_PATH;
  }

  return resolveRedirectPath(`${url.pathname}${url.search}`);
}

export { NEW_PASSWORD_PATH, resolveEmailLinkDestination, resolveEmailLinkType };
