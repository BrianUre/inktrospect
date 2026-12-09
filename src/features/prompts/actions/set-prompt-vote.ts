"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { NotSignedInError } from "../types/errors";
import type { CommunityActionResult } from "../types/prompt";
import { toCommunityActionFailure } from "../utils/community-action-failure";
import { parsePromptId } from "../utils/community-prompt-input";
import {
  isAlreadyDone,
  toCommunityWriteFailure,
} from "../utils/community-write-failure";

interface SetPromptVoteOptions {
  promptId: number;
  hasVoted: boolean;
}

/** Casts or takes back the reader's upvote. Asking for the state it's already in succeeds. */
async function setPromptVote({
  promptId,
  hasVoted,
}: SetPromptVoteOptions): Promise<CommunityActionResult<null>> {
  const id = parsePromptId(promptId);

  if (!id.ok) {
    return toCommunityActionFailure(id.error);
  }

  const { session, communityPrompts } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  const voted = hasVoted
    ? await communityPrompts.castVote(id.value)
    : await communityPrompts.withdrawVote(id.value, user.id);

  if (!voted.ok && !isAlreadyDone(voted.error)) {
    return toCommunityActionFailure(toCommunityWriteFailure(voted.error));
  }

  return ok(null);
}

export { setPromptVote };
