import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

interface JournalOwnerInterface {
  userId: string;
  /** Shown in the user's passkey manager next to the journal's passkeys. */
  email: string | null;
}

/** The signed-in user, or `null` for a visitor. `getClaims` verifies the session JWT. */
async function getJournalOwner(
  supabase: SupabaseClient<Database>,
): Promise<JournalOwnerInterface | null> {
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claims === undefined) {
    return null;
  }

  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
  };
}

export { getJournalOwner };
export type { JournalOwnerInterface };
