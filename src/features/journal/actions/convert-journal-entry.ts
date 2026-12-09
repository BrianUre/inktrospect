"use server";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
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

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (!(await journal.isCurrentVault(input.value.vaultId))) {
    return toJournalActionFailure(new JournalChangedError());
  }

  const isConverted = await journal.replacePlainEntry(input.value);

  if (!isConverted.ok) {
    return toJournalActionFailure(toJournalWriteFailure(isConverted.error));
  }

  return ok({ isConverted: isConverted.value });
}

export { convertJournalEntry };
