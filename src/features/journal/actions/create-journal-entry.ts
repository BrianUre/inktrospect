"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalEntryInput } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** PostgreSQL's unique violation: an entry with this id already exists. */
const UNIQUE_VIOLATION_CODE = "23505";

/** Saves a new entry. The browser picks the id, because the ciphertext is bound to it. */
async function createJournalEntry(
  raw: unknown,
): Promise<JournalActionResult<{ updatedAt: string }>> {
  const input = parseJournalEntryInput(raw);

  if (!input.ok) {
    return toJournalActionFailure(input.error);
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  // `user_id` defaults to the caller in the database; RLS checks it on insert.
  const { data, error } = await supabase
    .from("journal_entries")
    .insert({
      id: input.value.id,
      preview_ciphertext: input.value.previewCiphertext,
      preview_iv: input.value.previewIv,
      body_ciphertext: input.value.bodyCiphertext,
      body_iv: input.value.bodyIv,
    })
    .select("updated_at")
    .single();

  // The entry already exists: an earlier create went through but its response
  // was lost. Save this version over it; RLS only matches the caller's own row.
  if (error?.code === UNIQUE_VIOLATION_CODE) {
    const { data: updated, error: updateError } = await supabase
      .from("journal_entries")
      .update({
        preview_ciphertext: input.value.previewCiphertext,
        preview_iv: input.value.previewIv,
        body_ciphertext: input.value.bodyCiphertext,
        body_iv: input.value.bodyIv,
      })
      .eq("id", input.value.id)
      .select("updated_at")
      .single();

    if (updateError) {
      return toJournalActionFailure(toJournalWriteFailure(updateError));
    }

    return ok({ updatedAt: updated.updated_at });
  }

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  return ok({ updatedAt: data.updated_at });
}

export { createJournalEntry };
