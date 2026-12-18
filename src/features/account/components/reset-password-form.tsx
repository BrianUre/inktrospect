"use client";

import { useRouter } from "next/navigation";
import { useActionState, type ReactElement } from "react";
import { toast } from "sonner";

import { SubmitButton } from "@/components/ui/submit-button";

import { setPassword, type SetPasswordResult } from "../actions/set-password";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../utils/credentials-input";
import { DEFAULT_REDIRECT_PATH } from "../utils/redirect-path";
import { CredentialField } from "./credential-field";
import { FormAlert } from "./form-alert";

function ResetPasswordForm(): ReactElement {
  const router = useRouter();

  /**
   * Saves the new password, then leaves for the app.
   * @param _previous The form's previous outcome, unused.
   * @param formData The submitted form.
   * @returns The outcome, for the form to show a refusal.
   */
  async function submitNewPassword(
    _previous: SetPasswordResult | null,
    formData: FormData,
  ): Promise<SetPasswordResult> {
    const result = await setPassword(formData);

    if (result.ok) {
      toast.success("Password saved");
      router.replace(DEFAULT_REDIRECT_PATH);
    }

    return result;
  }

  const [result, formAction] = useActionState(submitNewPassword, null);
  const error = result !== null && !result.ok ? result.error : null;
  const formMessage =
    error !== null && error.code !== "INVALID_CREDENTIALS_INPUT"
      ? error.message
      : null;

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-4"
      data-testid="reset-password-form"
    >
      {formMessage === null ? null : (
        <FormAlert message={formMessage} data-testid="reset-password-error" />
      )}
      <CredentialField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        required
        error={error?.fieldErrors.password ?? null}
        data-testid="reset-password-password"
      />
      <CredentialField
        name="confirmPassword"
        label="Repeat the new password"
        type="password"
        autoComplete="new-password"
        required
        error={error?.fieldErrors.confirmPassword ?? null}
        data-testid="reset-password-confirm"
      />
      <SubmitButton className="h-11 w-full" data-testid="reset-password-submit">
        Save password
      </SubmitButton>
      <p className="text-xs text-slate-500">
        This is the password you sign in with. It doesn&apos;t unlock or reset a
        private journal, which keeps its own passphrase and recovery key.
      </p>
    </form>
  );
}

export { ResetPasswordForm };
