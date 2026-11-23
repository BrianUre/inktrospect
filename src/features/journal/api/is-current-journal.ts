import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

/**
 * Whether `vaultId` is still the caller's recovery slot. A page that loaded
 * before the journal was reset elsewhere holds the old journal key; letting it
 * add a passkey or passphrase would wrap a key the new journal can't use.
 */
async function isCurrentJournal(
  supabase: SupabaseClient<Database>,
  vaultId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("journal_keys")
    .select("id")
    .eq("id", vaultId)
    .eq("kind", "recovery")
    .maybeSingle();

  return data !== null;
}

export { isCurrentJournal };
