"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { isCurrentJournal } from "../api/is-current-journal";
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

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  if (!(await isCurrentJournal(supabase, vaultId.value))) {
    return toJournalActionFailure(new JournalChangedError());
  }

  // A user has at most one slot of each of these kinds; RLS limits it to theirs,
  // and selecting it back proves a row changed.
  const { error } = await supabase
    .from("journal_keys")
    .update({
      wrapped_key: slot.value.wrappedKey,
      iv: slot.value.iv,
      salt: slot.value.salt,
      kdf_params:
        slot.value.kdfParams === null ? null : { ...slot.value.kdfParams },
    })
    .eq("user_id", owner.userId)
    .eq("kind", slot.value.kind)
    .select("id")
    .single();

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { replaceJournalKey };
