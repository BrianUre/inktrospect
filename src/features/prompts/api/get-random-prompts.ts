import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, type Result } from "@/types/result";

import { PromptFetchError, type PromptError } from "../types/errors";
import type { PromptFiltersInterface, PromptInterface } from "../types/prompt";
import { parsePromptCards } from "../utils/parse-prompt-card";
import { BATCH_SIZE } from "../utils/prompt-deck";

interface GetRandomPromptsOptions {
  filters: PromptFiltersInterface;
  excludeIds?: number[];
}

/** A random batch of our own prompts. The deal returns vote and author columns too; the app deck shows none of them. */
async function getRandomPrompts(
  supabase: SupabaseClient<Database>,
  { filters, excludeIds = [] }: GetRandomPromptsOptions,
): Promise<Result<PromptInterface[], PromptError>> {
  const { data, error } = await supabase.rpc("get_collection_prompts", {
    collection_slug: "app",
    target_language: filters.language,
    filter_category_id: filters.categoryId ?? undefined,
    filter_tag_id: filters.tagId ?? undefined,
    exclude_ids: excludeIds,
    batch_size: BATCH_SIZE,
  });

  if (error) {
    return err(new PromptFetchError(error.message));
  }

  return parsePromptCards(data.map((row) => row.card));
}

export { getRandomPrompts };
