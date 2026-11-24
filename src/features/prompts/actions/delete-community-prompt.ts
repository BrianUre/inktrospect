"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
import { NotSignedInError, PromptUnavailableError } from "../types/errors";
import type { CommunityActionResult } from "../types/prompt";
import { toCommunityActionFailure } from "../utils/community-action-failure";
import { parsePromptId } from "../utils/community-prompt-input";
import { toCommunityWriteFailure } from "../utils/community-write-failure";

/** Deletes the reader's own prompt, as long as it's only in the community collection. */
async function deleteCommunityPrompt({
  promptId,
}: {
  promptId: number;
}): Promise<CommunityActionResult<null>> {
  const id = parsePromptId(promptId);

  if (!id.ok) {
    return toCommunityActionFailure(id.error);
  }

  const supabase = await createClient();
  const userId = await getSignedInUserId(supabase);

  if (userId === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  const { data: isDeleted, error } = await supabase.rpc(
    "delete_community_prompt",
    { target_prompt_id: id.value },
  );

  if (error) {
    return toCommunityActionFailure(toCommunityWriteFailure(error));
  }

  if (!isDeleted) {
    return toCommunityActionFailure(new PromptUnavailableError());
  }

  return ok(null);
}

export { deleteCommunityPrompt };
