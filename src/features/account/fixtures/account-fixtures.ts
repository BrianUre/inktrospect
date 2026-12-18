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

/** Values for the sign-up, sign-in and password forms. */
const credentials = {
  email: "writer@example.com",
  emailAsTyped: "  Writer@Example.com ",
  notAnEmail: "writer-at-example",
  password: "a-long-enough-password",
  otherPassword: "another-long-password",
  shortPassword: "short",
  tooLongPassword: "a".repeat(73),
  blankPassword: "",
};

/** The fields a refused credentials form reports on. */
const credentialsFieldErrorKey = {
  displayName: "displayName",
  email: "email",
  password: "password",
  confirmPassword: "confirmPassword",
};

/** The emailed link's parameters, as `/auth/confirm` receives them. */
const emailLink = {
  origin: "https://www.inktrospect.com",
  confirmationType: "email",
  recoveryType: "recovery",
  unknownType: "magiclink",
  next: "https://www.inktrospect.com/journal/new?lang=es",
  nextPath: "/journal/new?lang=es",
  nextOnAnotherSite: "https://evil.example.com/journal/new",
  nextAsPath: "/journal/new",
  defaultPath: "/prompts",
  newPasswordPath: "/reset-password",
};

/** A request's host headers, and the origin Next.js would give it locally. */
const requestOrigin = {
  serverOrigin: "http://localhost:3000",
  host: "127.0.0.1:3000",
  originOfHost: "http://127.0.0.1:3000",
  forwardedHost: "www.inktrospect.com",
  forwardedProtocol: "https",
  originOfForwardedHost: "https://www.inktrospect.com",
};

export {
  credentials,
  credentialsFieldErrorKey,
  displayName,
  emailLink,
  email,
  emailInitial,
  profileFieldErrorKey,
  requestOrigin,
  sameOriginPath,
  signInErrorCode,
  unsafeRedirectValues,
  validDisplayNameInitials,
};
