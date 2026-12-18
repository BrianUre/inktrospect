"use client";

import { useActionState, type ReactElement } from "react";
import { toast } from "sonner";

import { SubmitButton } from "@/components/ui/submit-button";

import {
  requestPasswordLink,
  type RequestPasswordLinkResult,
} from "../actions/request-password-link";

interface PasswordSettingsProps {
  /** The account's address, where the link goes. */
  email: string;
}

/**
 * Asks for the password link and reports a refusal.
 * @param _previous The previous outcome, unused.
 * @param formData The submitted form, carrying the account's email.
 * @returns The outcome, for the section to confirm the email went out.
 */
async function submitPasswordLink(
  _previous: RequestPasswordLinkResult | null,
  formData: FormData,
): Promise<RequestPasswordLinkResult> {
  const result = await requestPasswordLink(formData);

  if (!result.ok) {
    toast.error(result.error.message);
  }

  return result;
}

/**
 * The profile page's password section. It emails a link instead of asking for
 * the current password: an account made with Google may not have one, and the
 * link works the same for changing a password and for setting the first one.
 */
function PasswordSettings({ email }: PasswordSettingsProps): ReactElement {
  const [result, formAction] = useActionState(submitPasswordLink, null);

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="font-medium text-slate-900">Password</h2>
        <p className="text-sm text-slate-500">
          Change your password, or set one to sign in with your email as well as
          with Google. We&apos;ll email you a link to choose it.
        </p>
      </div>
      {result?.ok === true ? (
        <p
          role="status"
          className="text-sm text-slate-700"
          data-testid="profile-password-sent"
        >
          We sent a link to <span className="font-medium">{email}</span>. Open
          it to choose your new password.
        </p>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="email" value={email} />
          <SubmitButton variant="outline" data-testid="profile-password-link">
            Email me a link
          </SubmitButton>
        </form>
      )}
    </section>
  );
}

export { PasswordSettings };
