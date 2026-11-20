"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
import { NotSignedInError } from "../types/errors";
import type { InspoActionResult } from "../types/inspo";
import { toInspoActionFailure } from "../utils/inspo-action-failure";
import { parseInspoIdeaId } from "../utils/inspo-idea-id";
import { toInspoWriteFailure } from "../utils/inspo-write-failure";

/** Moves a done idea back into the backlog. */
async function reopenInspoIdea(
  rawId: unknown,
): Promise<InspoActionResult<null>> {
  const id = parseInspoIdeaId(rawId);

  if (!id.ok) {
    return toInspoActionFailure(id.error);
  }

  const supabase = await createClient();
  const userId = await getSignedInUserId(supabase);

  if (userId === null) {
    return toInspoActionFailure(new NotSignedInError());
  }

  // RLS limits the update to the caller's own ideas; selecting it back proves a row changed.
  const { error } = await supabase
    .from("inspo_ideas")
    .update({ completed_at: null })
    .eq("id", id.value)
    .select("id")
    .single();

  if (error) {
    return toInspoActionFailure(toInspoWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { reopenInspoIdea };
