import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import type { AccountInterface } from "../types/account";
import { AccountFetchError } from "../types/errors";

/** The signed-in user, or `null` for a visitor. `getClaims` verifies the session JWT. */
async function getAccount(
  supabase: SupabaseClient<Database>,
): Promise<Result<AccountInterface | null, AccountFetchError>> {
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims ?? null;

  // A missing or invalid session just means nobody is signed in.
  if (claims === null) {
    return ok(null);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", claims.sub)
    .maybeSingle();

  if (error) {
    return err(new AccountFetchError(error.message));
  }

  return ok({
    id: claims.sub,
    email: claims.email ?? null,
    displayName: profile?.display_name ?? null,
    avatarUrl: profile?.avatar_url ?? null,
  });
}

export { getAccount };
