"use server";

import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type { CredentialsActionErrorInterface } from "../types/account";
import { PasswordLinkExpiredError } from "../types/errors";
import {
  toCredentialsActionError,
  toCredentialsFailure,
} from "../utils/credentials-failure";
import { parseNewPasswordInput } from "../utils/credentials-input";

type SetPasswordResult = Result<null, CredentialsActionErrorInterface>;

/**
 * Sets the signed-in user's password; the session comes from the emailed
 * link they just opened. Called by the "choose a new password" form.
 * @param formData Carries `password` and `confirmPassword`.
 */
async function setPassword(formData: FormData): Promise<SetPasswordResult> {
  const input = parseNewPasswordInput({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!input.ok) {
    return err(toCredentialsActionError(input.error));
  }

  const { session } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return err(toCredentialsActionError(new PasswordLinkExpiredError()));
  }

  const saved = await session.setPassword(input.value.password);

  if (!saved.ok) {
    return err(toCredentialsActionError(toCredentialsFailure(saved.error)));
  }

  return ok(null);
}

export { setPassword };
export type { SetPasswordResult };
