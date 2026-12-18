"use client";

import { MailCheck } from "lucide-react";
import { useActionState, type ReactElement } from "react";

import { SubmitButton } from "@/components/ui/submit-button";

import {
  signUpWithPassword,
  type SignUpResult,
} from "../actions/sign-up-with-password";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../utils/credentials-input";
import { DISPLAY_NAME_MAX_LENGTH } from "../utils/profile-input";
import { CredentialField } from "./credential-field";
import { FormAlert } from "./form-alert";

interface SignUpFormProps {
  /** Where to land once the email is confirmed. */
  next: string;
}

interface SignUpStateInterface {
  result: SignUpResult | null;
  displayName: string;
  email: string;
}

/**
 * Runs the sign-up action.
 * @param _previous The form's previous state, unused.
 * @param formData The submitted form.
 * @returns The outcome, and the name and email to put back in the form.
 */
async function submitSignUp(
  _previous: SignUpStateInterface,
  formData: FormData,
): Promise<SignUpStateInterface> {
  // React resets the form after the action, so a rejected submit carries what
  // the user typed back in as the new defaults. The password is typed again.
  return {
    result: await signUpWithPassword(formData),
    displayName: String(formData.get("displayName") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
}

function SignUpForm({ next }: SignUpFormProps): ReactElement {
  const [state, formAction] = useActionState(submitSignUp, {
    result: null,
    displayName: "",
    email: "",
  });

  if (state.result?.ok === true) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm"
        data-testid="sign-up-sent"
      >
        <MailCheck className="size-8 text-purple-600" aria-hidden />
        <p className="font-medium text-slate-900">Check your email</p>
        <p>
          If <span className="font-medium">{state.result.value.email}</span> can
          be used for a new account, we sent it a link to confirm it. Open the
          link to finish signing up.
        </p>
        <p className="text-slate-500">
          No email? You may already have an account: sign in, or reset your
          password.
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
      data-testid="sign-up-form"
    >
      <input type="hidden" name="next" value={next} />
      {formMessage === null ? null : (
        <FormAlert message={formMessage} data-testid="sign-up-error" />
      )}
      <CredentialField
        name="displayName"
        label="Name"
        autoComplete="name"
        maxLength={DISPLAY_NAME_MAX_LENGTH}
        defaultValue={state.displayName}
        required
        error={error?.fieldErrors.displayName ?? null}
        data-testid="sign-up-display-name"
      />
      <CredentialField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        required
        error={error?.fieldErrors.email ?? null}
        data-testid="sign-up-email"
      />
      <CredentialField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        required
        error={error?.fieldErrors.password ?? null}
        data-testid="sign-up-password"
      />
      <SubmitButton className="h-11 w-full" data-testid="sign-up-submit">
        Create account
      </SubmitButton>
    </form>
  );
}

export { SignUpForm };
