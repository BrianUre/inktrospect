"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
import { NotSignedInError } from "../types/errors";
import type {
  CommunityActionResult,
  CommunityPromptInputInterface,
} from "../types/prompt";
import { toCommunityActionFailure } from "../utils/community-action-failure";
import { parseCommunityPromptInput } from "../utils/community-prompt-input";
import { toCommunityWriteFailure } from "../utils/community-write-failure";

interface SubmittedPromptInterface {
  id: number;
  /** What was stored, so the deck can deal the new prompt without reloading. */
  input: CommunityPromptInputInterface;
}

/** Shares a prompt with the community. It goes live at once, in the language it was written in. */
async function submitCommunityPrompt(
  formData: FormData,
): Promise<CommunityActionResult<SubmittedPromptInterface>> {
  const input = parseCommunityPromptInput({
    content: formData.get("content"),
    language: formData.get("language"),
    categoryId: formData.get("categoryId"),
    isAnonymous: formData.get("isAnonymous"),
  });

  if (!input.ok) {
    return toCommunityActionFailure(input.error);
  }

  const supabase = await createClient();
  const userId = await getSignedInUserId(supabase);

  if (userId === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  // The database function records the caller as the author and adds the prompt to `community`.
  const { data, error } = await supabase.rpc("submit_community_prompt", {
    prompt_content: input.value.content,
    prompt_language: input.value.language,
    prompt_category_id: input.value.categoryId,
    is_anonymous: input.value.isAnonymous,
  });

  if (error) {
    return toCommunityActionFailure(toCommunityWriteFailure(error));
  }

  return ok({ id: data, input: input.value });
}

export { submitCommunityPrompt };
export type { SubmittedPromptInterface };
