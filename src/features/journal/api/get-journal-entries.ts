import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { JournalFetchError } from "../types/errors";
import type { EncryptedJournalEntryInterface } from "../types/journal";

/** The caller's entries, newest first, as encrypted previews: the bodies stay on the server until opened. */
async function getJournalEntries(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Result<EncryptedJournalEntryInterface[], JournalFetchError>> {
  // RLS already limits rows to the caller; the filter lets Postgres use the user index.
  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, preview_ciphertext, preview_iv, created_at, updated_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return err(new JournalFetchError(error.message));
  }

  return ok(
    data.map((row) => ({
      id: row.id,
      previewCiphertext: row.preview_ciphertext,
      previewIv: row.preview_iv,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  );
}

export { getJournalEntries };
