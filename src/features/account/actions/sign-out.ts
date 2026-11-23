"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Ends the session on this device only; other devices stay signed in. The
 * caller leaves the page with a full load (see `useSignOut`), not a redirect
 * from here, so nothing held in memory survives the sign-out.
 */
async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
}

export { signOut };
