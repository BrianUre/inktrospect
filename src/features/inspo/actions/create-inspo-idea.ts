"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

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

  const { session, inspo } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toInspoActionFailure(new NotSignedInError());
  }

  const ideaId = await inspo.createIdea(input.value);

  if (!ideaId.ok) {
    return toInspoActionFailure(toInspoWriteFailure(ideaId.error));
  }

  refresh();

  return ok({ id: ideaId.value });
}

export { createInspoIdea };
