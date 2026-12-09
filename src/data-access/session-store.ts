import { err, ok, type Result } from "@/types/result";
import type { SessionUserInterface } from "@/types/session";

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
   * Ends the session on this device only; other devices stay signed in.
   * Called by the `signOut` Server Action.
   */
  async signOutOnThisDevice(): Promise<void> {
    await this.client.auth.signOut({ scope: "local" });
  }
}

export { SessionStore };
