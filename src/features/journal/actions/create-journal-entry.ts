"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalEntryWrite } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/**
 * Saves a new entry, plain or encrypted (the database refuses the form the
 * journal's mode doesn't allow). The browser picks the id, because an
 * encrypted entry's ciphertext is bound to it; saving the same id again
 * overwrites, so a retry after a lost response is safe.
 */
async function createJournalEntry(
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

  const updatedAt = await journal.saveNewEntry(input.value);

  if (!updatedAt.ok) {
    return toJournalActionFailure(toJournalWriteFailure(updatedAt.error));
  }

  return ok({ updatedAt: updatedAt.value });
}

export { createJournalEntry };
