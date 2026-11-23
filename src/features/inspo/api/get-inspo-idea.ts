import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { InspoFetchError } from "../types/errors";
import type { InspoIdeaInterface } from "../types/inspo";

/** One of the caller's ideas, or `null` when it doesn't exist (or isn't theirs). */
async function getInspoIdea(
  supabase: SupabaseClient<Database>,
  id: number,
): Promise<Result<InspoIdeaInterface | null, InspoFetchError>> {
  const { data, error } = await supabase
    .from("inspo_ideas")
    .select("id, title, description, category_id, created_at, completed_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return err(new InspoFetchError(error.message));
  }

  if (data === null) {
    return ok(null);
  }

  return ok({
    id: data.id,
    title: data.title,
    description: data.description,
    categoryId: data.category_id,
    createdAt: data.created_at,
    completedAt: data.completed_at,
  });
}

export { getInspoIdea };
