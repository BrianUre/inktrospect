"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { isCurrentJournal } from "../api/is-current-journal";
import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { toJournalEntryColumns } from "../utils/journal-entry-columns";
import { parseJournalEntryWrite } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/**
 * Replaces an entry's content. Called by autosave, so it doesn't refresh the
 * page. In a private journal this also encrypts an entry still stored plain.
 */
async function updateJournalEntry(
  raw: unknown,
): Promise<JournalActionResult<{ updatedAt: string }>> {
  const input = parseJournalEntryWrite(raw);

  if (!input.ok) {
    return toJournalActionFailure(input.error);
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (
    input.value.form === "encrypted" &&
    !(await isCurrentJournal(supabase, input.value.vaultId))
  ) {
    return toJournalActionFailure(new JournalChangedError());
  }

  // RLS limits the update to the caller's own entries; selecting it back proves a row changed.
  const { data, error } = await supabase
    .from("journal_entries")
    .update(toJournalEntryColumns(input.value))
    .eq("id", input.value.id)
    .select("updated_at")
    .single();

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  return ok({ updatedAt: data.updated_at });
}

export { updateJournalEntry };
