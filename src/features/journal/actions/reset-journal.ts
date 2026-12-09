"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Deletes every entry and key of the caller, for a user who lost every way to unlock. */
async function resetJournal(): Promise<JournalActionResult<null>> {
  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  const reset = await journal.resetJournal();

  if (!reset.ok) {
    return toJournalActionFailure(toJournalWriteFailure(reset.error));
  }

  refresh();

  return ok(null);
}

export { resetJournal };
