"use client";

import Link from "next/link";
import { useActionState, type ReactElement } from "react";

import { SubmitButton } from "@/components/ui/submit-button";

import {
  signInWithPassword,
  type SignInResult,
} from "../actions/sign-in-with-password";
import { CredentialField } from "./credential-field";
import { FormAlert } from "./form-alert";

interface PasswordSignInFormProps {
  /** Where to land once signed in. */
  next: string;
}

interface PasswordSignInStateInterface {
  result: SignInResult | null;
  email: string;
}

/**
 * Runs the sign-in action; it only comes back when the sign-in was refused.
 * @param _previous The form's previous state, unused.
 * @param formData The submitted form.
 * @returns The refusal, and the email to put back in the form.
 */
async function submitSignIn(
  _previous: PasswordSignInStateInterface,
  formData: FormData,
): Promise<PasswordSignInStateInterface> {
  // React resets the form after the action, so a rejected submit carries the
  // email back in as the new default. The password is typed again.
  return {
    result: await signInWithPassword(formData),
    email: String(formData.get("email") ?? ""),
  };
}

function PasswordSignInForm({ next }: PasswordSignInFormProps): ReactElement {
  const [state, formAction] = useActionState(submitSignIn, {
    result: null,
    email: "",
  });
  const error =
    state.result !== null && !state.result.ok ? state.result.error : null;
  const formMessage =
    error !== null && error.code !== "INVALID_CREDENTIALS_INPUT"
      ? error.message
      : null;

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-4"
      data-testid="sign-in-password-form"
    >
      <input type="hidden" name="next" value={next} />
      {formMessage === null ? null : (
        <FormAlert message={formMessage} data-testid="sign-in-password-error" />
      )}
      <CredentialField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        required
        error={error?.fieldErrors.email ?? null}
        data-testid="sign-in-email"
      />
      <CredentialField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        error={error?.fieldErrors.password ?? null}
        data-testid="sign-in-password"
      />
      <Link
        href="/forgot-password"
        className="self-end text-sm text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline"
        data-testid="sign-in-forgot-password"
      >
        Forgot your password?
      </Link>
      <SubmitButton className="h-11 w-full" data-testid="sign-in-submit">
        Sign in
      </SubmitButton>
    </form>
  );
}

export { PasswordSignInForm };
