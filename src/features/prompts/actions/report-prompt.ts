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

  const { session, communityPrompts } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toCommunityActionFailure(new NotSignedInError());
  }

  const reported = await communityPrompts.reportPrompt(id.value);

  if (!reported.ok && !isAlreadyDone(reported.error)) {
    return toCommunityActionFailure(toCommunityWriteFailure(reported.error));
  }

  return ok(null);
}

export { reportPrompt };
