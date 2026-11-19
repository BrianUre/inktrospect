const FALLBACK_INITIAL = "?";

/** Up to two letters for the avatar fallback, from the name or else the email. */
function getInitials(displayName: string | null, email: string | null): string {
  const words = (displayName ?? "").trim().split(/\s+/).filter(Boolean);

  if (words.length > 0) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  const emailInitial = email?.trim()[0];

  return emailInitial ? emailInitial.toUpperCase() : FALLBACK_INITIAL;
}

export { FALLBACK_INITIAL, getInitials };
