"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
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

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (
    input.value.form === "encrypted" &&
    !(await journal.isCurrentVault(input.value.vaultId))
  ) {
    return toJournalActionFailure(new JournalChangedError());
  }

  const updatedAt = await journal.updateEntry(input.value);

  if (!updatedAt.ok) {
    return toJournalActionFailure(toJournalWriteFailure(updatedAt.error));
  }

  return ok({ updatedAt: updatedAt.value });
}

export { updateJournalEntry };
