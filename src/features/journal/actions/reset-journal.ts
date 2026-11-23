"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Deletes every entry and key of the caller, for a user who lost every way to unlock. */
async function resetJournal(): Promise<JournalActionResult<null>> {
  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  const { error } = await supabase.rpc("reset_journal");

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { resetJournal };
