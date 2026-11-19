const SIGN_IN_ERROR_MESSAGES: Record<string, string> = {
  "sign-in-failed": "We couldn't reach Google. Please try again.",
  "callback-failed": "Sign-in didn't finish. Please try again.",
};

/** The message for the `?error=` code the auth flow redirects with, or `null`. */
function resolveSignInErrorMessage(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    !Object.hasOwn(SIGN_IN_ERROR_MESSAGES, value)
  ) {
    return null;
  }

  return SIGN_IN_ERROR_MESSAGES[value] ?? null;
}

export { resolveSignInErrorMessage };
