"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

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

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  const deleted = await journal.deleteKey(id.value);

  if (!deleted.ok) {
    return toJournalActionFailure(toJournalWriteFailure(deleted.error));
  }

  refresh();

  return ok(null);
}

export { deleteJournalKey };
