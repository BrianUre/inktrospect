import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, type Result } from "@/types/result";

import { PromptFetchError, type PromptError } from "../types/errors";
import type {
  CommunityPromptInterface,
  PromptFiltersInterface,
} from "../types/prompt";
import { parseCommunityPrompts } from "../utils/parse-community-prompts";
import { BATCH_SIZE } from "../utils/prompt-deck";

interface GetCommunityPromptsOptions {
  filters: PromptFiltersInterface;
  excludeIds?: number[];
}

/** A random batch of community prompts in the reader's language, with what the reader can do with each. */
async function getCommunityPrompts(
  supabase: SupabaseClient<Database>,
  { filters, excludeIds = [] }: GetCommunityPromptsOptions,
): Promise<Result<CommunityPromptInterface[], PromptError>> {
  const { data, error } = await supabase.rpc("get_collection_prompts", {
    collection_slug: "community",
    target_language: filters.language,
    filter_category_id: filters.categoryId ?? undefined,
    exclude_ids: excludeIds,
    batch_size: BATCH_SIZE,
  });

  if (error) {
    return err(new PromptFetchError(error.message));
  }

  return parseCommunityPrompts(data);
}

export { getCommunityPrompts };
