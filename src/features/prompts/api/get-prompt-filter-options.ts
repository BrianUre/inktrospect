import type { DataAccessError } from "@/data-access/data-access-error";
import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type {
  PromptFilterOptionsInterface,
  PromptFiltersInterface,
} from "../types/prompt";

const POPULAR_TAG_LIMIT = 20;

/**
 * What the filter menu offers for a collection. Called by the prompts page.
 * @param filters The page's language and collection.
 * @returns Every category, and the collection's most used tags.
 */
async function getPromptFilterOptions({
  language,
  collection,
}: Pick<PromptFiltersInterface, "language" | "collection">): Promise<
  Result<PromptFilterOptionsInterface, DataAccessError>
> {
  const { prompts } = await getDataAccess();
  const [categories, tags] = await Promise.all([
    prompts.findCategories(language),
    prompts.findPopularTags({ language, collection, limit: POPULAR_TAG_LIMIT }),
  ]);

  if (!categories.ok) {
    return err(categories.error);
  }

  if (!tags.ok) {
    return err(tags.error);
  }

  return ok({ categories: categories.value, tags: tags.value });
}

export { getPromptFilterOptions };
