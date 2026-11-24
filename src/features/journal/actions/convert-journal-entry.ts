"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { isCurrentJournal } from "../api/is-current-journal";
import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { toJournalEntryColumns } from "../utils/journal-entry-columns";
import { parseEncryptedJournalEntryWrite } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/**
 * Replaces a plain entry with its encrypted version, while making the journal
 * private. Only touches the entry if it's still plain: if the user edited it
 * meanwhile (which saves it encrypted), that newer version wins. Doesn't
 * refresh the page; the caller does once every entry is done.
 */
async function convertJournalEntry(
  raw: unknown,
): Promise<JournalActionResult<{ isConverted: boolean }>> {
  const input = parseEncryptedJournalEntryWrite(raw);

  if (!input.ok) {
    return toJournalActionFailure(input.error);
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (!(await isCurrentJournal(supabase, input.value.vaultId))) {
    return toJournalActionFailure(new JournalChangedError());
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .update(toJournalEntryColumns(input.value))
    .eq("id", input.value.id)
    .not("body", "is", null)
    .select("id");

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  return ok({ isConverted: data.length > 0 });
}

export { convertJournalEntry };
