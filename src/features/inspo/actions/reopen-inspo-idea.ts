"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { NotSignedInError } from "../types/errors";
import type { InspoActionResult } from "../types/inspo";
import { toInspoActionFailure } from "../utils/inspo-action-failure";
import { parseInspoIdeaId } from "../utils/inspo-idea-id";
import { toInspoWriteFailure } from "../utils/inspo-write-failure";

/** Moves a done idea back into the backlog. */
async function reopenInspoIdea(
  rawId: unknown,
): Promise<InspoActionResult<null>> {
  const id = parseInspoIdeaId(rawId);

  if (!id.ok) {
    return toInspoActionFailure(id.error);
  }

  const { session, inspo } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toInspoActionFailure(new NotSignedInError());
  }

  const written = await inspo.reopenIdea(id.value);

  if (!written.ok) {
    return toInspoActionFailure(toInspoWriteFailure(written.error));
  }

  refresh();

  return ok(null);
}

export { reopenInspoIdea };
