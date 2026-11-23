import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { JournalFetchError } from "../types/errors";
import type { JournalKeySlotInterface } from "../types/journal";
import { parseArgon2Params } from "../utils/journal-input";

/** The caller's ways to unlock their journal. Empty until the journal is set up. */
async function getJournalKeys(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Result<JournalKeySlotInterface[], JournalFetchError>> {
  // RLS already limits rows to the caller; the filter states the intent.
  const { data, error } = await supabase
    .from("journal_keys")
    .select(
      "id, kind, wrapped_key, iv, salt, kdf_params, credential_id, label, created_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    return err(new JournalFetchError(error.message));
  }

  return ok(
    data.map((row) => ({
      id: row.id,
      kind: row.kind,
      wrappedKey: row.wrapped_key,
      iv: row.iv,
      salt: row.salt,
      kdfParams: parseArgon2Params(row.kdf_params),
      credentialId: row.credential_id,
      label: row.label,
      createdAt: row.created_at,
    })),
  );
}

export { getJournalKeys };
