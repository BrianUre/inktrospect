"use server";

import { refresh } from "next/cache";

import { getDataAccess } from "@/data-access/server";
import { ok } from "@/types/result";

import { JournalAlreadySetUpError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalVaultInput } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Saves a new journal's first two key slots: the recovery key and one everyday way in. */
async function createJournalVault(
  rawSlots: unknown,
): Promise<JournalActionResult<{ vaultId: string }>> {
  const slots = parseJournalVaultInput(rawSlots);

  if (!slots.ok) {
    return toJournalActionFailure(slots.error);
  }

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  const vaultId = await journal.createVault(slots.value);

  // The user already has a recovery key, so the journal is already private.
  if (!vaultId.ok && vaultId.error.kind === "already-exists") {
    return toJournalActionFailure(new JournalAlreadySetUpError());
  }

  if (!vaultId.ok) {
    return toJournalActionFailure(toJournalWriteFailure(vaultId.error));
  }

  refresh();

  // The recovery slot's id names this journal; see `JournalKeyProvider`.
  return ok({ vaultId: vaultId.value });
}

export { createJournalVault };
