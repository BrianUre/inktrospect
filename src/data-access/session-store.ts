import { err, ok, type Result } from "@/types/result";
import type {
  EmailLinkType,
  PasswordCredentialsInterface,
  PasswordSignUpInterface,
  SessionUserInterface,
} from "@/types/session";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";

/** The visitor's session: who is signed in, and signing in and out. */
class SessionStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's (or the browser's) database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * The signed-in user, verified from the session JWT (never read unverified
   * from the cookie). Called by every page, board and Server Action that needs
   * to know who is asking.
   * @returns The user, or `null` for a visitor. A missing or invalid session
   *   just means nobody is signed in.
   */
  async findSignedInUser(): Promise<SessionUserInterface | null> {
    const { data } = await this.client.auth.getClaims();
    const claims = data?.claims;

    if (claims === undefined) {
      return null;
    }

    return {
      id: claims.sub,
      email: typeof claims.email === "string" ? claims.email : null,
    };
  }

  /**
   * Starts the Google OAuth flow. Called by the `signInWithGoogle` Server Action.
   * @param redirectTo Where Google sends the user back to: `/auth/callback`.
   * @returns The Google URL to send the user to.
   */
  async startGoogleSignIn(
    redirectTo: string,
  ): Promise<Result<string, DataAccessError>> {
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data.url);
  }

  /**
   * Trades the one-time OAuth code for a session cookie. Called by the
   * `/auth/callback` route.
   * @param code The code Google's redirect carried.
   */
  async exchangeSignInCode(
    code: string,
  ): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.exchangeCodeForSession(code);

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Creates an account with a password and emails its confirmation link. The
   * name lands in `profiles.display_name` through the `handle_new_user`
   * trigger. Called by the `signUpWithPassword` Server Action.
   * @param signUp The name, email, password, and where the emailed link ends up.
   * @returns Nothing on success, which the auth service also answers for an
   *   address that already has an account (it sends no email then), so the
   *   caller can't tell the two apart. Fails with `rate-limited` or
   *   `invalid-input` (an address or password the auth service refuses).
   */
  async signUpWithPassword({
    displayName,
    email,
    password,
    redirectTo,
  }: PasswordSignUpInterface): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: displayName },
        emailRedirectTo: redirectTo,
      },
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Signs in with an email and password, setting the session cookie. Called
   * by the `signInWithPassword` Server Action.
   * @param credentials The email and password.
   * @returns Nothing on success. Fails with `invalid-credentials`,
   *   `email-not-confirmed` or `rate-limited`.
   */
  async signInWithPassword({
    email,
    password,
  }: PasswordCredentialsInterface): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Emails a link that lets the account's owner choose a new password. Called
   * by the `requestPasswordLink` Server Action.
   * @param email The account's address.
   * @returns Nothing on success, also when no account has that address (no
   *   email is sent then). Fails with `rate-limited`.
   */
  async sendPasswordLink(
    email: string,
  ): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.resetPasswordForEmail(email);

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Trades the one-time token of an emailed link for a session cookie. Called
   * by the `/auth/confirm` route.
   * @param tokenHash The token the link carried.
   * @param type What the link is for.
   * @returns Nothing on success. Fails when the link is expired, already used
   *   or made up.
   */
  async confirmEmailLink(
    tokenHash: string,
    type: EmailLinkType,
  ): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Sets the signed-in user's password. The auth service ends the user's
   * other sessions when it changes. Called by the `setPassword` Server Action.
   * @param password The new password.
   * @returns Nothing on success. Fails with `invalid-input` when the auth
   *   service refuses the password (too weak, or the current one).
   */
  async setPassword(password: string): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.auth.updateUser({ password });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Ends the session on this device only; other devices stay signed in.
   * Called by the `signOut` Server Action.
   */
  async signOutOnThisDevice(): Promise<void> {
    await this.client.auth.signOut({ scope: "local" });
  }
}

export { SessionStore };
