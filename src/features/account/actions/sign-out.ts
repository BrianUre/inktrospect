"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { DEFAULT_REDIRECT_PATH } from "../utils/redirect-path";

/** Ends the session on this device only; other devices stay signed in. */
async function signOut(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });

  redirect(DEFAULT_REDIRECT_PATH);
}

export { signOut };
