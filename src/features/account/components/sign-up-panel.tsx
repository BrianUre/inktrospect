import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { getCurrentAccount } from "../api/get-current-account";
import { resolveRedirectPath } from "../utils/redirect-path";
import { GoogleSignInForm } from "./google-sign-in-form";
import { OrDivider } from "./or-divider";
import { SignUpForm } from "./sign-up-form";

interface SignUpPanelProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Reads the session and the URL, so render it inside a `<Suspense>`. */
async function SignUpPanel({
  searchParams,
}: SignUpPanelProps): Promise<ReactElement> {
  const { next } = await searchParams;
  const nextPath = resolveRedirectPath(next);

  const account = await getCurrentAccount();

  // Already signed in: there is nothing to do here.
  if (account.ok && account.value !== null) {
    redirect(nextPath);
  }

  const signInHref = `/sign-in?${new URLSearchParams({ next: nextPath }).toString()}`;

  return (
    <div className="flex w-full flex-col gap-4">
      <GoogleSignInForm next={nextPath} />
      <OrDivider />
      <SignUpForm next={nextPath} />
      <p className="text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href={signInHref}
          className="font-medium text-slate-900 underline-offset-4 hover:underline"
          data-testid="sign-up-sign-in"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export { SignUpPanel };
