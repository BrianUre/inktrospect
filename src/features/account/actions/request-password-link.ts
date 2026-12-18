"use server";

import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type { CredentialsActionErrorInterface } from "../types/account";
import {
  toCredentialsActionError,
  toCredentialsFailure,
} from "../utils/credentials-failure";
import { parseEmailInput } from "../utils/credentials-input";

type RequestPasswordLinkResult = Result<
  { email: string },
  CredentialsActionErrorInterface
>;

/**
 * Emails a link that lets the account's owner choose a new password. Open to
 * visitors; the auth service limits how often an address is mailed
 * (`max_frequency`) and how many emails go out per hour (`email_sent`).
 * Called by the forgot-password form and the profile page's password section.
 * @param formData Carries `email`.
 * @returns The address. An address without an account gets the same answer
 *   (and no email), so the form can't be used to find out who has one.
 */
async function requestPasswordLink(
  formData: FormData,
): Promise<RequestPasswordLinkResult> {
  const input = parseEmailInput({ email: formData.get("email") });

  if (!input.ok) {
    return err(toCredentialsActionError(input.error));
  }

  const { session } = await getDataAccess();
  const sent = await session.sendPasswordLink(input.value.email);

  if (!sent.ok) {
    return err(toCredentialsActionError(toCredentialsFailure(sent.error)));
  }

  return ok({ email: input.value.email });
}

export { requestPasswordLink };
export type { RequestPasswordLinkResult };
