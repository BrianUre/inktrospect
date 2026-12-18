/** The signed-in user as the session states them, verified from its JWT. */
interface SessionUserInterface {
  id: string;
  email: string | null;
}

/** What a visitor gives to create an account with a password. */
interface PasswordSignUpInterface {
  displayName: string;
  email: string;
  password: string;
  /** Where the confirmation email's link ends up, as a URL on this site. */
  redirectTo: string;
}

/** An email and the password that goes with it. */
interface PasswordCredentialsInterface {
  email: string;
  password: string;
}

/**
 * What an emailed link is for: confirming a new account's address (`email`)
 * or letting the user choose a new password (`recovery`).
 */
type EmailLinkType = "email" | "recovery";

export type {
  EmailLinkType,
  PasswordCredentialsInterface,
  PasswordSignUpInterface,
  SessionUserInterface,
};
