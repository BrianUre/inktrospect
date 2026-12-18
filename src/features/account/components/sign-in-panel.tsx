import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { getCurrentAccount } from "../api/get-current-account";
import { resolveRedirectPath } from "../utils/redirect-path";
import { resolveSignInErrorMessage } from "../utils/sign-in-error";
import { FormAlert } from "./form-alert";
import { GoogleSignInForm } from "./google-sign-in-form";
import { OrDivider } from "./or-divider";
import { PasswordSignInForm } from "./password-sign-in-form";

interface SignInPanelProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Reads the session and the URL, so render it inside a `<Suspense>`. */
async function SignInPanel({
  searchParams,
}: SignInPanelProps): Promise<ReactElement> {
  const { next, error } = await searchParams;
  const nextPath = resolveRedirectPath(next);
  const errorMessage = resolveSignInErrorMessage(error);

  const account = await getCurrentAccount();

  // Already signed in: there is nothing to do here.
  if (account.ok && account.value !== null) {
    redirect(nextPath);
  }

  const signUpHref = `/sign-up?${new URLSearchParams({ next: nextPath }).toString()}`;

  return (
    <div className="flex w-full flex-col gap-4">
      {errorMessage === null ? null : (
        <FormAlert message={errorMessage} data-testid="sign-in-error" />
      )}
      <GoogleSignInForm next={nextPath} />
      <OrDivider />
      <PasswordSignInForm next={nextPath} />
      <p className="text-sm text-slate-500">
        New to Inktrospect?{" "}
        <Link
          href={signUpHref}
          className="font-medium text-slate-900 underline-offset-4 hover:underline"
          data-testid="sign-in-sign-up"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export { SignInPanel };
