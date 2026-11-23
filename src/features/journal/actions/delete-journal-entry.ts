"use server";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalId } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

async function deleteJournalEntry(
  rawId: unknown,
): Promise<JournalActionResult<null>> {
  const id = parseJournalId(rawId);

  if (!id.ok) {
    return toJournalActionFailure(id.error);
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  // RLS limits the delete to the caller's own entries; selecting it back proves a row went.
  const { error } = await supabase
    .from("journal_entries")
    .delete()
    .eq("id", id.value)
    .select("id")
    .single();

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  return ok(null);
}

export { deleteJournalEntry };
