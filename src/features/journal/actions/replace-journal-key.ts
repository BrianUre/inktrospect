"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { JournalChangedError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import {
  parseJournalId,
  parseReplacedJournalKeyInput,
} from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Swaps in a new passphrase or a new recovery key. The old one stops working at once. */
async function replaceJournalKey(
  rawSlot: unknown,
  rawVaultId: unknown,
): Promise<JournalActionResult<null>> {
  const vaultId = parseJournalId(rawVaultId);

  if (!vaultId.ok) {
    return toJournalActionFailure(vaultId.error);
  }

  const slot = parseReplacedJournalKeyInput(rawSlot);

  if (!slot.ok) {
    return toJournalActionFailure(slot.error);
  }

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (!(await journal.isCurrentVault(vaultId.value))) {
    return toJournalActionFailure(new JournalChangedError());
  }

  const replaced = await journal.replaceKey(user.id, slot.value);

  if (!replaced.ok) {
    return toJournalActionFailure(toJournalWriteFailure(replaced.error));
  }

  refresh();

  return ok(null);
}

export { replaceJournalKey };
