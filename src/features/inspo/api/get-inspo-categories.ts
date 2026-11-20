import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { InspoFetchError } from "../types/errors";
import type { InspoCategoryInterface } from "../types/inspo";

/** The Inspo page is in English; prompts are the only translated content so far. */
const INSPO_LANGUAGE = "en";

/** The prompt categories an idea can be filed under. */
async function getInspoCategories(
  supabase: SupabaseClient<Database>,
): Promise<Result<InspoCategoryInterface[], InspoFetchError>> {
  const { data, error } = await supabase.rpc("get_categories", {
    target_language: INSPO_LANGUAGE,
  });

  if (error) {
    return err(new InspoFetchError(error.message));
  }

  return ok(data);
}

export { getInspoCategories };
