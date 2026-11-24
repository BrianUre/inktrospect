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

/** Reports someone else's community prompt. The reader stops seeing it; three reports hide it for everyone. */
async function reportPrompt({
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

  const { error } = await supabase
    .from("prompt_reports")
    .insert({ prompt_id: id.value });

  if (error && !isAlreadyDone(error)) {
    return toCommunityActionFailure(toCommunityWriteFailure(error));
  }

  return ok(null);
}

export { reportPrompt };
