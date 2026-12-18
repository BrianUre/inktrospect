"use client";

import { MailCheck } from "lucide-react";
import { useActionState, type ReactElement } from "react";

import { SubmitButton } from "@/components/ui/submit-button";

import {
  requestPasswordLink,
  type RequestPasswordLinkResult,
} from "../actions/request-password-link";
import { CredentialField } from "./credential-field";
import { FormAlert } from "./form-alert";

interface ForgotPasswordStateInterface {
  result: RequestPasswordLinkResult | null;
  email: string;
}

/**
 * Runs the password-link action.
 * @param _previous The form's previous state, unused.
 * @param formData The submitted form.
 * @returns The outcome, and the email to put back in the form.
 */
async function submitForgotPassword(
  _previous: ForgotPasswordStateInterface,
  formData: FormData,
): Promise<ForgotPasswordStateInterface> {
  // React resets the form after the action, so a rejected submit carries the
  // email back in as the new default.
  return {
    result: await requestPasswordLink(formData),
    email: String(formData.get("email") ?? ""),
  };
}

function ForgotPasswordForm(): ReactElement {
  const [state, formAction] = useActionState(submitForgotPassword, {
    result: null,
    email: "",
  });

  if (state.result?.ok === true) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm"
        data-testid="forgot-password-sent"
      >
        <MailCheck className="size-8 text-purple-600" aria-hidden />
        <p className="font-medium text-slate-900">Check your email</p>
        <p>
          If <span className="font-medium">{state.result.value.email}</span> has
          an account, we sent it a link to choose a new password.
        </p>
      </div>
    );
  }

  const error = state.result?.error ?? null;
  const formMessage =
    error !== null && error.code !== "INVALID_CREDENTIALS_INPUT"
      ? error.message
      : null;

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-4"
      data-testid="forgot-password-form"
    >
      {formMessage === null ? null : (
        <FormAlert message={formMessage} data-testid="forgot-password-error" />
      )}
      <CredentialField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        required
        error={error?.fieldErrors.email ?? null}
        data-testid="forgot-password-email"
      />
      <SubmitButton
        className="h-11 w-full"
        data-testid="forgot-password-submit"
      >
        Email me a link
      </SubmitButton>
    </form>
  );
}

export { ForgotPasswordForm };
