"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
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

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub ?? null;

  if (userId === null) {
    return toFailure(new NotSignedInError());
  }

  // RLS limits the update to the caller's own row; selecting it back proves a row changed.
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: input.value.displayName })
    .eq("id", userId)
    .select("id")
    .single();

  if (error) {
    return toFailure(new ProfileUpdateError(error.message));
  }

  // The header avatar shows the name too, so re-render the page around the form.
  refresh();

  return ok(input.value);
}

export { updateProfile };
export type { UpdateProfileResult };
