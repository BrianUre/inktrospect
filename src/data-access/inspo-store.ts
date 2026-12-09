import type {
  InspoIdeaInputInterface,
  InspoIdeaInterface,
} from "@/features/inspo/types/inspo";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";

/**
 * The `inspo_ideas` rows: each user's private backlog. RLS limits every read
 * and write to the caller's own ideas, so an idea that isn't theirs reads as
 * `not-found`. Inserts are rate-limited by `enforce_inspo_idea_limits`.
 */
class InspoStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * A user's ideas, newest first. Called by the Inspo board.
   * @param userId The signed-in user. RLS already limits rows to them; the
   *   filter lets Postgres use the user index.
   */
  async findIdeasOf(
    userId: string,
  ): Promise<Result<InspoIdeaInterface[], DataAccessError>> {
    const { data, error } = await this.client
      .from("inspo_ideas")
      .select("id, title, description, category_id, created_at, completed_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(
      data.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        categoryId: row.category_id,
        createdAt: row.created_at,
        completedAt: row.completed_at,
      })),
    );
  }

  /**
   * Adds an idea for the caller (`user_id` defaults to them). Called by the
   * `createInspoIdea` Server Action.
   * @param input The validated idea.
   * @returns The new idea's id; `rate-limited` or `limit-reached` when the
   *   database refuses it.
   */
  async createIdea(
    input: InspoIdeaInputInterface,
  ): Promise<Result<number, DataAccessError>> {
    const { data, error } = await this.client
      .from("inspo_ideas")
      .insert({
        title: input.title,
        description: input.description,
        category_id: input.categoryId,
      })
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data.id);
  }

  /**
   * Rewrites an idea's title, description and category. Called by the
   * `updateInspoIdea` Server Action.
   * @param ideaId The idea to change.
   * @param input The validated new content.
   * @returns `not-found` when no idea of the caller's has that id.
   */
  async updateIdea(
    ideaId: number,
    input: InspoIdeaInputInterface,
  ): Promise<Result<null, DataAccessError>> {
    return this.changeIdea(ideaId, {
      title: input.title,
      description: input.description,
      category_id: input.categoryId,
    });
  }

  /**
   * Marks an idea as journaled about. Called by the `completeInspoIdea` Server Action.
   * @param ideaId The idea that's done.
   * @param completedAt When, as an ISO timestamp.
   * @returns `not-found` when no idea of the caller's has that id.
   */
  async markIdeaDone(
    ideaId: number,
    completedAt: string,
  ): Promise<Result<null, DataAccessError>> {
    return this.changeIdea(ideaId, { completed_at: completedAt });
  }

  /**
   * Moves a done idea back into the backlog. Called by the `reopenInspoIdea`
   * Server Action.
   * @param ideaId The idea to reopen.
   * @returns `not-found` when no idea of the caller's has that id.
   */
  async reopenIdea(ideaId: number): Promise<Result<null, DataAccessError>> {
    return this.changeIdea(ideaId, { completed_at: null });
  }

  /**
   * Deletes an idea. Called by the `deleteInspoIdea` Server Action.
   * @param ideaId The idea to delete.
   * @returns `not-found` when no idea of the caller's has that id.
   */
  async deleteIdea(ideaId: number): Promise<Result<null, DataAccessError>> {
    // Selecting the row back proves one went.
    const { error } = await this.client
      .from("inspo_ideas")
      .delete()
      .eq("id", ideaId)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Updates one idea's columns. Called by the update methods above.
   * @param ideaId The idea to change.
   * @param columns The columns to set.
   * @returns `not-found` when no idea of the caller's has that id.
   */
  private async changeIdea(
    ideaId: number,
    columns: {
      title?: string;
      description?: string | null;
      category_id?: number | null;
      completed_at?: string | null;
    },
  ): Promise<Result<null, DataAccessError>> {
    // Selecting the row back proves one changed.
    const { error } = await this.client
      .from("inspo_ideas")
      .update(columns)
      .eq("id", ideaId)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }
}

export { InspoStore };
