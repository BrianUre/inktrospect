import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, type Result } from "@/types/result";

import { PromptFetchError, type PromptError } from "../types/errors";
import type {
  CommunityPromptInterface,
  PromptFiltersInterface,
} from "../types/prompt";
import { COMMUNITY_PAGE_SIZE } from "../utils/community-feed";
import { parseCommunityPrompts } from "../utils/parse-community-prompts";

interface GetCommunityPromptsOptions {
  filters: PromptFiltersInterface;
  offset?: number;
}

/** One page of community prompts in the reader's language, sorted the way the filters say. */
async function getCommunityPrompts(
  supabase: SupabaseClient<Database>,
  { filters, offset = 0 }: GetCommunityPromptsOptions,
): Promise<Result<CommunityPromptInterface[], PromptError>> {
  const { data, error } = await supabase.rpc("get_collection_prompts", {
    collection_slug: "community",
    target_language: filters.language,
    sort_order: filters.sort,
    filter_category_id: filters.categoryId ?? undefined,
    page_offset: offset,
    page_size: COMMUNITY_PAGE_SIZE,
  });

  if (error) {
    return err(new PromptFetchError(error.message));
  }

  return parseCommunityPrompts(data);
}

export { getCommunityPrompts };
