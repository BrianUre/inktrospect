"use server";

import { headers } from "next/headers";

import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type { CredentialsActionErrorInterface } from "../types/account";
import { CredentialsRequestError } from "../types/errors";
import {
  toCredentialsActionError,
  toCredentialsFailure,
} from "../utils/credentials-failure";
import { parseSignUpInput } from "../utils/credentials-input";
import { resolveRedirectPath } from "../utils/redirect-path";

type SignUpResult = Result<{ email: string }, CredentialsActionErrorInterface>;

/**
 * Creates an account with a password and emails its confirmation link; the
 * user is signed in once they open it. Called by the sign-up form.
 * @param formData Carries `displayName`, `email`, `password` and `next`, where
 *   to land once the address is confirmed.
 * @returns The address the email went to. An address that already has an
 *   account gets the same answer (and no email), so the form can't be used
 *   to find out who has one.
 */
async function signUpWithPassword(formData: FormData): Promise<SignUpResult> {
  const input = parseSignUpInput({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!input.ok) {
    return err(toCredentialsActionError(input.error));
  }

  // Browsers always send Origin with a Server Action POST, and Next.js rejects
  // the action when it doesn't match the host, so it's safe to build on.
  const origin = (await headers()).get("origin");

  if (origin === null) {
    return err(
      toCredentialsActionError(new CredentialsRequestError("No Origin header")),
    );
  }

  const next = resolveRedirectPath(formData.get("next"));
  const { session } = await getDataAccess();
  const signedUp = await session.signUpWithPassword({
    ...input.value,
    redirectTo: new URL(next, origin).toString(),
  });

  // With email confirmation off (never in production) the auth service names
  // an address that is taken; answer as if it weren't.
  if (!signedUp.ok && signedUp.error.kind !== "already-exists") {
    return err(toCredentialsActionError(toCredentialsFailure(signedUp.error)));
  }

  return ok({ email: input.value.email });
}

export { signUpWithPassword };
export type { SignUpResult };
