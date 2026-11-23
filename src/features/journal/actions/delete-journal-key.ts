"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalId } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Removes a passkey or the passphrase. RLS refuses the recovery key, which reads as "not found". */
async function deleteJournalKey(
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

  const { error } = await supabase
    .from("journal_keys")
    .delete()
    .eq("id", id.value)
    .select("id")
    .single();

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { deleteJournalKey };
