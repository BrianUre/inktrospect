import { CircleAlert } from "lucide-react";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getAccount } from "../api/get-account";
import { resolveRedirectPath } from "../utils/redirect-path";
import { resolveSignInErrorMessage } from "../utils/sign-in-error";
import { GoogleSignInForm } from "./google-sign-in-form";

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

  const supabase = await createClient();
  const account = await getAccount(supabase);

  // Already signed in: there is nothing to do here.
  if (account.ok && account.value !== null) {
    redirect(nextPath);
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {errorMessage === null ? null : (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-left text-sm text-red-700"
          data-testid="sign-in-error"
        >
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {errorMessage}
        </p>
      )}
      <GoogleSignInForm next={nextPath} />
    </div>
  );
}

export { SignInPanel };
