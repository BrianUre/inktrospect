"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getDataAccess } from "@/data-access/server";

import { resolveRedirectPath } from "../utils/redirect-path";

const SIGN_IN_FAILED_PATH = "/sign-in?error=sign-in-failed";

/**
 * Starts the Google OAuth flow; Google sends the user back to `/auth/callback`.
 * Called by the sign-in form.
 * @param formData Carries `next`, where to land once signed in.
 */
async function signInWithGoogle(formData: FormData): Promise<never> {
  const next = resolveRedirectPath(formData.get("next"));
  // Browsers always send Origin with a Server Action POST, and Next.js rejects
  // the action when it doesn't match the host, so it's safe to build on.
  const origin = (await headers()).get("origin");

  if (origin === null) {
    redirect(SIGN_IN_FAILED_PATH);
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("next", next);

  const { session } = await getDataAccess();
  const googleUrl = await session.startGoogleSignIn(callbackUrl.toString());

  if (!googleUrl.ok) {
    redirect(SIGN_IN_FAILED_PATH);
  }

  redirect(googleUrl.value);
}

export { signInWithGoogle };
