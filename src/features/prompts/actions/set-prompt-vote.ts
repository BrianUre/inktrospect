"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getSignedInUserId } from "../api/get-signed-in-user-id";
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

  const supabase = await createClient();
  const userId = await getSignedInUserId(supabase);

  if (userId === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  // `user_id` defaults to the caller in the database; RLS checks it, and that the prompt is someone else's.
  const { error } = hasVoted
    ? await supabase.from("prompt_votes").insert({ prompt_id: id.value })
    : await supabase
        .from("prompt_votes")
        .delete()
        .eq("prompt_id", id.value)
        .eq("user_id", userId);

  if (error && !isAlreadyDone(error)) {
    return toCommunityActionFailure(toCommunityWriteFailure(error));
  }

  return ok(null);
}

export { setPromptVote };
