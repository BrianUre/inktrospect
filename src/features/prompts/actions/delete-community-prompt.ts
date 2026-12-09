"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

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

  const { session, communityPrompts } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  const isDeleted = await communityPrompts.deleteOwnCommunityPrompt(id.value);

  if (!isDeleted.ok) {
    return toCommunityActionFailure(toCommunityWriteFailure(isDeleted.error));
  }

  if (!isDeleted.value) {
    return toCommunityActionFailure(new PromptUnavailableError());
  }

  return ok(null);
}

export { deleteCommunityPrompt };
