import type {
  CommunityPromptInputInterface,
  CommunityPromptInterface,
} from "@/features/prompts/types/prompt";
import { BATCH_SIZE } from "@/features/prompts/utils/prompt-deck";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";
import type { DealPromptsOptions } from "./prompt-store";
import { parseCommunityPrompts } from "./prompt-rows";

/**
 * The prompts users share (the `community` collection), with their votes and
 * reports. Users never write to the prompt tables: sharing and deleting go
 * through SECURITY DEFINER functions.
 */
class CommunityPromptStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's (or the browser's) database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * A random batch of community prompts in the reader's language, with what
   * the reader can do with each. Called by the prompts page and, in the
   * browser, by the community deck for its next batch.
   * @param options The deck's filters, and the ids it already holds.
   */
  async dealCommunityPrompts({
    filters,
    excludeIds = [],
  }: DealPromptsOptions): Promise<
    Result<CommunityPromptInterface[], DataAccessError>
  > {
    const { data, error } = await this.client.rpc("get_collection_prompts", {
      collection_slug: "community",
      target_language: filters.language,
      filter_category_id: filters.categoryId ?? undefined,
      exclude_ids: excludeIds,
      batch_size: BATCH_SIZE,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return parseCommunityPrompts(data);
  }

  /**
   * Shares a prompt. The database records the caller as its author and adds
   * it to `community`. Called by the `submitCommunityPrompt` Server Action.
   * @param input The validated prompt.
   * @returns The new prompt's id; `invalid-input`, `conflict` (a duplicate) or
   *   `rate-limited` when the database refuses it.
   */
  async submitCommunityPrompt(
    input: CommunityPromptInputInterface,
  ): Promise<Result<number, DataAccessError>> {
    const { data, error } = await this.client.rpc("submit_community_prompt", {
      prompt_content: input.content,
      prompt_language: input.language,
      prompt_category_id: input.categoryId,
      is_anonymous: input.isAnonymous,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data);
  }

  /**
   * Deletes the caller's own prompt while it's only in `community`. Called by
   * the `deleteCommunityPrompt` Server Action.
   * @param promptId The prompt to delete.
   * @returns Whether a prompt was deleted (`false`: not theirs, or also in `app`).
   */
  async deleteOwnCommunityPrompt(
    promptId: number,
  ): Promise<Result<boolean, DataAccessError>> {
    const { data, error } = await this.client.rpc("delete_community_prompt", {
      target_prompt_id: promptId,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data);
  }

  /**
   * Upvotes a prompt. `user_id` defaults to the caller; RLS checks it, and
   * that the prompt is someone else's. Called by the `setPromptVote` Server Action.
   * @param promptId The prompt to upvote.
   * @returns `already-exists` when the vote is already there; `forbidden` or
   *   `missing-reference` when the prompt can't be voted on.
   */
  async castVote(promptId: number): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client
      .from("prompt_votes")
      .insert({ prompt_id: promptId });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Takes back the caller's upvote. Called by the `setPromptVote` Server Action.
   * @param promptId The prompt the vote is on.
   * @param userId The signed-in user, whose vote it is.
   */
  async withdrawVote(
    promptId: number,
    userId: string,
  ): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client
      .from("prompt_votes")
      .delete()
      .eq("prompt_id", promptId)
      .eq("user_id", userId);

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Reports someone else's community prompt. Called by the `reportPrompt`
   * Server Action.
   * @param promptId The prompt to report.
   * @returns `already-exists` when the caller already reported it; `forbidden`
   *   or `missing-reference` when it can't be reported.
   */
  async reportPrompt(promptId: number): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client
      .from("prompt_reports")
      .insert({ prompt_id: promptId });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }
}

export { CommunityPromptStore };
