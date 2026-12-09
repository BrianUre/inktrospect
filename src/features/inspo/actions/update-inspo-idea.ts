"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { NotSignedInError } from "../types/errors";
import type {
  InspoActionResult,
  InspoIdeaInputInterface,
} from "../types/inspo";
import { toInspoActionFailure } from "../utils/inspo-action-failure";
import { parseInspoIdeaId } from "../utils/inspo-idea-id";
import { parseInspoIdeaInput } from "../utils/inspo-idea-input";
import { toInspoWriteFailure } from "../utils/inspo-write-failure";

async function updateInspoIdea(
  formData: FormData,
): Promise<InspoActionResult<InspoIdeaInputInterface>> {
  const id = parseInspoIdeaId(formData.get("id"));

  if (!id.ok) {
    return toInspoActionFailure(id.error);
  }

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

  const written = await inspo.updateIdea(id.value, input.value);

  if (!written.ok) {
    return toInspoActionFailure(toInspoWriteFailure(written.error));
  }

  refresh();

  return ok(input.value);
}

export { updateInspoIdea };
