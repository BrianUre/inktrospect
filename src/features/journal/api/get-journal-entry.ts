import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { JournalFetchError } from "../types/errors";
import type { StoredJournalEntryWithBodyInterface } from "../types/journal";
import { toStoredEntryPart } from "../utils/journal-entry-columns";
import {
  parseJournalEntryBodyValue,
  parseJournalEntryPreviewValue,
} from "../utils/journal-entry-payload";

/**
 * One of the caller's entries, or `null` when it doesn't exist (or isn't
 * theirs). Used by the entry page, and in the browser when making the journal
 * private.
 */
async function getJournalEntry(
  supabase: SupabaseClient<Database>,
  entryId: string,
): Promise<
  Result<StoredJournalEntryWithBodyInterface | null, JournalFetchError>
> {
  const { data, error } = await supabase
    .from("journal_entries")
    .select(
      "id, preview, preview_ciphertext, preview_iv, body, body_ciphertext, body_iv, created_at, updated_at",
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
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    preview: toStoredEntryPart(
      {
        plain: data.preview,
        ciphertext: data.preview_ciphertext,
        iv: data.preview_iv,
      },
      parseJournalEntryPreviewValue,
    ),
    body: toStoredEntryPart(
      { plain: data.body, ciphertext: data.body_ciphertext, iv: data.body_iv },
      parseJournalEntryBodyValue,
    ),
  });
}

export { getJournalEntry };
