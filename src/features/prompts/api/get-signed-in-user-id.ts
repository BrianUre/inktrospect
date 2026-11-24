import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

/** The caller's user id, or `null` when nobody is signed in. `getClaims` verifies the session JWT. */
async function getSignedInUserId(
  supabase: SupabaseClient<Database>,
): Promise<string | null> {
  const { data: claimsData } = await supabase.auth.getClaims();

  return claimsData?.claims.sub ?? null;
}

export { getSignedInUserId };
