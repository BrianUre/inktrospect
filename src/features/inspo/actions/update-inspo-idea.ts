"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
import { NotSignedInError } from "../types/errors";
import type {
  InspoActionResult,
  InspoIdeaInputInterface,
} from "../types/inspo";
import { toInspoActionFailure } from "../utils/inspo-action-failure";
import { parseInspoIdeaId } from "../utils/inspo-idea-id";
import { parseInspoIdeaInput } from "../utils/inspo-idea-input";
import { toInspoWriteFailure } from "../utils/inspo-write-failure";

async function updateInspoIdea(
  formData: FormData,
): Promise<InspoActionResult<InspoIdeaInputInterface>> {
  const id = parseInspoIdeaId(formData.get("id"));

  if (!id.ok) {
    return toInspoActionFailure(id.error);
  }

  const input = parseInspoIdeaInput({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
  });

  if (!input.ok) {
    return toInspoActionFailure(input.error);
  }

  const supabase = await createClient();
  const userId = await getSignedInUserId(supabase);

  if (userId === null) {
    return toInspoActionFailure(new NotSignedInError());
  }

  // RLS limits the update to the caller's own ideas; selecting it back proves a row changed.
  const { error } = await supabase
    .from("inspo_ideas")
    .update({
      title: input.value.title,
      description: input.value.description,
      category_id: input.value.categoryId,
    })
    .eq("id", id.value)
    .select("id")
    .single();

  if (error) {
    return toInspoActionFailure(toInspoWriteFailure(error));
  }

  refresh();

  return ok(input.value);
}

export { updateInspoIdea };
