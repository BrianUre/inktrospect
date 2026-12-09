"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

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

  const { session, communityPrompts } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  const promptId = await communityPrompts.submitCommunityPrompt(input.value);

  if (!promptId.ok) {
    return toCommunityActionFailure(toCommunityWriteFailure(promptId.error));
  }

  return ok({ id: promptId.value, input: input.value });
}

export { submitCommunityPrompt };
export type { SubmittedPromptInterface };
