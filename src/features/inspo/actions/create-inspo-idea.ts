"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
import { NotSignedInError } from "../types/errors";
import type { InspoActionResult } from "../types/inspo";
import { toInspoActionFailure } from "../utils/inspo-action-failure";
import { parseInspoIdeaInput } from "../utils/inspo-idea-input";
import { toInspoWriteFailure } from "../utils/inspo-write-failure";

async function createInspoIdea(
  formData: FormData,
): Promise<InspoActionResult<{ id: number }>> {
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

  // `user_id` defaults to the caller in the database; RLS checks it on insert.
  const { data, error } = await supabase
    .from("inspo_ideas")
    .insert({
      title: input.value.title,
      description: input.value.description,
      category_id: input.value.categoryId,
    })
    .select("id")
    .single();

  if (error) {
    return toInspoActionFailure(toInspoWriteFailure(error));
  }

  refresh();

  return ok({ id: data.id });
}

export { createInspoIdea };
