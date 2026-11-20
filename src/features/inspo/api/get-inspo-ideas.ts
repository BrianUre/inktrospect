import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { InspoFetchError } from "../types/errors";
import type { InspoIdeaInterface } from "../types/inspo";
import { getSignedInUserId } from "./get-signed-in-user-id";

/** The signed-in user's ideas, or `null` for a visitor. */
async function getInspoIdeas(
  supabase: SupabaseClient<Database>,
): Promise<Result<InspoIdeaInterface[] | null, InspoFetchError>> {
  const userId = await getSignedInUserId(supabase);

  // A missing or invalid session just means nobody is signed in.
  if (userId === null) {
    return ok(null);
  }

  // RLS already limits rows to the caller; the filter lets Postgres use the user index.
  const { data, error } = await supabase
    .from("inspo_ideas")
    .select("id, title, description, category_id, created_at, completed_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return err(new InspoFetchError(error.message));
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

export { getInspoIdeas };
