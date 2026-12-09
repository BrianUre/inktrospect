import type { ProfileInterface } from "@/features/account/types/account";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";

/** The `profiles` rows: one per user, created by the `handle_new_user` trigger. */
class ProfileStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * A user's profile. Called by `getCurrentAccount`.
   * @param userId The signed-in user's id.
   * @returns The profile, or `null` when the row doesn't exist (yet).
   */
  async findProfile(
    userId: string,
  ): Promise<Result<ProfileInterface | null, DataAccessError>> {
    const { data, error } = await this.client
      .from("profiles")
      .select("display_name, avatar_url")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      return err(toDataAccessError(error));
    }

    if (data === null) {
      return ok(null);
    }

    return ok({ displayName: data.display_name, avatarUrl: data.avatar_url });
  }

  /**
   * Renames the user. RLS and a column grant limit this to their own row's
   * `display_name`. Called by the `updateProfile` Server Action.
   * @param userId The signed-in user's id.
   * @param displayName The validated new name.
   * @returns `not-found` when no row changed.
   */
  async updateDisplayName(
    userId: string,
    displayName: string,
  ): Promise<Result<null, DataAccessError>> {
    // Selecting the row back proves one changed.
    const { error } = await this.client
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", userId)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }
}

export { ProfileStore };
