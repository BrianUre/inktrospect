"use server";

import { redirect } from "next/navigation";

import { getDataAccess } from "@/data-access/server";
import { err, type Result } from "@/types/result";

import type { CredentialsActionErrorInterface } from "../types/account";
import {
  toCredentialsActionError,
  toCredentialsFailure,
} from "../utils/credentials-failure";
import { parseSignInInput } from "../utils/credentials-input";
import { resolveRedirectPath } from "../utils/redirect-path";

type SignInResult = Result<never, CredentialsActionErrorInterface>;

/**
 * Signs in with an email and password, then leaves for `next`. Called by the
 * sign-in form.
 * @param formData Carries `email`, `password` and `next`, where to land once signed in.
 * @returns Only a failure: a successful sign-in redirects.
 */
async function signInWithPassword(formData: FormData): Promise<SignInResult> {
  const input = parseSignInInput({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!input.ok) {
    return err(toCredentialsActionError(input.error));
  }

  const { session } = await getDataAccess();
  const signedIn = await session.signInWithPassword(input.value);

  if (!signedIn.ok) {
    return err(toCredentialsActionError(toCredentialsFailure(signedIn.error)));
  }

  redirect(resolveRedirectPath(formData.get("next")));
}

export { signInWithPassword };
export type { SignInResult };
