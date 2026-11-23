import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { JournalFetchError } from "../types/errors";
import type { EncryptedJournalEntryBodyInterface } from "../types/journal";

/** One of the caller's entries, encrypted, or `null` when it doesn't exist (or isn't theirs). */
async function getJournalEntry(
  supabase: SupabaseClient<Database>,
  entryId: string,
): Promise<
  Result<EncryptedJournalEntryBodyInterface | null, JournalFetchError>
> {
  const { data, error } = await supabase
    .from("journal_entries")
    .select(
      "id, preview_ciphertext, preview_iv, body_ciphertext, body_iv, created_at, updated_at",
    )
    .eq("id", entryId)
    .maybeSingle();

  if (error) {
    return err(new JournalFetchError(error.message));
  }

  if (data === null) {
    return ok(null);
  }

  return ok({
    id: data.id,
    previewCiphertext: data.preview_ciphertext,
    previewIv: data.preview_iv,
    bodyCiphertext: data.body_ciphertext,
    bodyIv: data.body_iv,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  });
}

export { getJournalEntry };
