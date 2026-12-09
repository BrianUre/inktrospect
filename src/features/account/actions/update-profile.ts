"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type { ProfileInputInterface } from "../types/account";
import {
  NotSignedInError,
  ProfileUpdateError,
  type ProfileUpdateFailure,
} from "../types/errors";
import { parseProfileInput } from "../utils/profile-input";

type UpdateProfileResult = Result<
  ProfileInputInterface,
  {
    code: ProfileUpdateFailure["code"];
    message: string;
    fieldErrors: Partial<Record<string, string>>;
  }
>;

function toFailure(error: ProfileUpdateFailure): UpdateProfileResult {
  return err({
    code: error.code,
    message: error.userMessage,
    fieldErrors: "fieldErrors" in error ? error.fieldErrors : {},
  });
}

async function updateProfile(formData: FormData): Promise<UpdateProfileResult> {
  const input = parseProfileInput({ displayName: formData.get("displayName") });

  if (!input.ok) {
    return toFailure(input.error);
  }

  const { session, profiles } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toFailure(new NotSignedInError());
  }

  const updated = await profiles.updateDisplayName(
    user.id,
    input.value.displayName,
  );

  if (!updated.ok) {
    return toFailure(new ProfileUpdateError(updated.error.message));
  }

  // The header avatar shows the name too, so re-render the page around the form.
  refresh();

  return ok(input.value);
}

export { updateProfile };
export type { UpdateProfileResult };
