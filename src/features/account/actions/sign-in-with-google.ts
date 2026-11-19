"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { resolveRedirectPath } from "../utils/redirect-path";

const SIGN_IN_FAILED_PATH = "/sign-in?error=sign-in-failed";

/** Starts the Google OAuth flow; Supabase sends the user back to `/auth/callback`. */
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

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl.toString() },
  });

  if (error) {
    redirect(SIGN_IN_FAILED_PATH);
  }

  redirect(data.url);
}

export { signInWithGoogle };
