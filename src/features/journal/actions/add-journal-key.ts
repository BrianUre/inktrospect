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
  parseAddedJournalKeyInput,
  parseJournalId,
} from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** Adds a passkey, or a passphrase when there is none yet. */
async function addJournalKey(
  rawSlot: unknown,
  rawVaultId: unknown,
): Promise<JournalActionResult<null>> {
  const vaultId = parseJournalId(rawVaultId);

  if (!vaultId.ok) {
    return toJournalActionFailure(vaultId.error);
  }

  const slot = parseAddedJournalKeyInput(rawSlot);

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

  const { error } = await supabase.from("journal_keys").insert({
    kind: slot.value.kind,
    wrapped_key: slot.value.wrappedKey,
    iv: slot.value.iv,
    salt: slot.value.salt,
    kdf_params:
      slot.value.kdfParams === null ? null : { ...slot.value.kdfParams },
    credential_id: slot.value.credentialId,
    label: slot.value.label,
  });

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { addJournalKey };
