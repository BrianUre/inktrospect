import type {
  CategoryInterface,
  CollectionSlug,
  Language,
  PromptFiltersInterface,
  PromptInterface,
  TagInterface,
} from "@/features/prompts/types/prompt";
import { BATCH_SIZE } from "@/features/prompts/utils/prompt-deck";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";
import { parsePromptCard, parsePromptCards } from "./prompt-rows";

/** What a deal asks for: the deck's filters, and the prompts it already holds. */
interface DealPromptsOptions {
  filters: PromptFiltersInterface;
  excludeIds?: number[];
}

/** Our own prompts (the `app` collection), and the categories and tags they're filed under. */
class PromptStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's (or the browser's) database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * A random batch of our prompts. The deal returns vote and author columns
   * too; the app deck shows none of them. Called by the prompts page and, in
   * the browser, by the app deck for its next batch.
   * @param options The deck's filters, and the ids it already holds.
   */
  async dealAppPrompts({
    filters,
    excludeIds = [],
  }: DealPromptsOptions): Promise<Result<PromptInterface[], DataAccessError>> {
    const { data, error } = await this.client.rpc("get_collection_prompts", {
      collection_slug: "app",
      target_language: filters.language,
      filter_category_id: filters.categoryId ?? undefined,
      filter_tag_id: filters.tagId ?? undefined,
      exclude_ids: excludeIds,
      batch_size: BATCH_SIZE,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return parsePromptCards(data.map((row) => row.card));
  }

  /**
   * Today's prompt, the same for everyone. Called by the prompts page.
   * @param language The language to read it in.
   * @returns The prompt, or `null` when there is none in that language.
   */
  async findDailyPrompt(
    language: Language,
  ): Promise<Result<PromptInterface | null, DataAccessError>> {
    const { data, error } = await this.client.rpc("get_daily_prompt", {
      target_language: language,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    if (data === null) {
      return ok(null);
    }

    return parsePromptCard(data);
  }

  /**
   * Every prompt category. Called by the prompts page's filters and by Inspo,
   * whose ideas borrow them.
   * @param language The language to name them in.
   */
  async findCategories(
    language: Language,
  ): Promise<Result<CategoryInterface[], DataAccessError>> {
    const { data, error } = await this.client.rpc("get_categories", {
      target_language: language,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data);
  }

  /**
   * The most used tags of a collection. Called by the prompts page's filters.
   * @param options The language to name them in, the collection, and how many.
   */
  async findPopularTags({
    language,
    collection,
    limit,
  }: {
    language: Language;
    collection: CollectionSlug;
    limit: number;
  }): Promise<Result<TagInterface[], DataAccessError>> {
    const { data, error } = await this.client.rpc("get_popular_tags", {
      target_language: language,
      result_limit: limit,
      collection_slug: collection,
    });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data.map(({ id, name }) => ({ id, name })));
  }
}

export { PromptStore };
export type { DealPromptsOptions };
