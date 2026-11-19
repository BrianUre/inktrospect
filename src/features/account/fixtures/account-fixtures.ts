const sameOriginPath = "/prompts?lang=es&category=2";

/** Destinations that would leave the site, or aren't paths at all. */
const unsafeRedirectValues: unknown[] = [
  "//evil.example.com",
  "/\\evil.example.com",
  "https://evil.example.com/prompts",
  "prompts",
  null,
  ["/profile"],
];

const displayName = {
  valid: "Brian Ure",
  padded: "   Brian Ure   ",
  blank: "    ",
  tooLong: "a".repeat(51),
};

const validDisplayNameInitials = "BU";

const email = "writer@example.com";

const emailInitial = "W";

const profileFieldErrorKey = "displayName";

const signInErrorCode = {
  known: "callback-failed",
  unknown: "something-else",
  inheritedProperty: "toString",
};

export {
  displayName,
  email,
  emailInitial,
  profileFieldErrorKey,
  sameOriginPath,
  signInErrorCode,
  unsafeRedirectValues,
  validDisplayNameInitials,
};
