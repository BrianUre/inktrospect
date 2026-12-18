import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { getCurrentAccount } from "../api/get-current-account";
import { ResetPasswordForm } from "./reset-password-form";

const FORGOT_PASSWORD_PATH = "/forgot-password";

/**
 * The new-password page's body. The emailed link signs the user in on its way
 * here, so a visitor without a session is sent to ask for a link. Reads the
 * session, so render it inside a `<Suspense>`.
 */
async function ResetPasswordPanel(): Promise<ReactElement> {
  const account = await getCurrentAccount();

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!account.ok) {
    throw new Error(account.error.message);
  }

  if (account.value === null) {
    redirect(FORGOT_PASSWORD_PATH);
  }

  return <ResetPasswordForm />;
}

export { ResetPasswordPanel };
