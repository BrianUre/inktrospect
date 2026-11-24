import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { PromptFetchError } from "../types/errors";
import type {
  CategoryInterface,
  PromptFiltersInterface,
  TagInterface,
} from "../types/prompt";

const POPULAR_TAG_LIMIT = 20;

interface PromptFilterOptionsInterface {
  categories: CategoryInterface[];
  tags: TagInterface[];
}

async function getPromptFilterOptions(
  supabase: SupabaseClient<Database>,
  {
    language,
    collection,
  }: Pick<PromptFiltersInterface, "language" | "collection">,
): Promise<Result<PromptFilterOptionsInterface, PromptFetchError>> {
  const [categories, tags] = await Promise.all([
    supabase.rpc("get_categories", { target_language: language }),
    supabase.rpc("get_popular_tags", {
      target_language: language,
      result_limit: POPULAR_TAG_LIMIT,
      collection_slug: collection,
    }),
  ]);

  if (categories.error) {
    return err(new PromptFetchError(categories.error.message));
  }

  if (tags.error) {
    return err(new PromptFetchError(tags.error.message));
  }

  return ok({
    categories: categories.data,
    tags: tags.data.map(({ id, name }) => ({ id, name })),
  });
}

export { getPromptFilterOptions };
export type { PromptFilterOptionsInterface };
