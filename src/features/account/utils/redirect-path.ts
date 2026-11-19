const DEFAULT_REDIRECT_PATH = "/prompts";

/**
 * Keeps a post-sign-in destination on this site. Only same-origin paths pass;
 * `//host` and `/\host` are protocol-relative in browsers, so they're rejected.
 */
function resolveRedirectPath(value: unknown): string {
  if (typeof value !== "string") {
    return DEFAULT_REDIRECT_PATH;
  }

  const isSameOriginPath =
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\");

  return isSameOriginPath ? value : DEFAULT_REDIRECT_PATH;
}

export { DEFAULT_REDIRECT_PATH, resolveRedirectPath };
