"use server";

import { refresh } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ok } from "@/types/result";

import { getJournalOwner } from "../api/get-journal-owner";
import { JournalAlreadySetUpError, NotSignedInError } from "../types/errors";
import type { JournalActionResult } from "../types/journal";
import { toJournalActionFailure } from "../utils/journal-action-failure";
import { parseJournalVaultInput } from "../utils/journal-input";
import { toJournalWriteFailure } from "../utils/journal-write-failure";

/** PostgreSQL's unique violation: the user already has a recovery key, so the journal exists. */
const UNIQUE_VIOLATION_CODE = "23505";

/** Saves a new journal's first two key slots: the recovery key and one everyday way in. */
async function createJournalVault(
  rawSlots: unknown,
): Promise<JournalActionResult<null>> {
  const slots = parseJournalVaultInput(rawSlots);

  if (!slots.ok) {
    return toJournalActionFailure(slots.error);
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return toJournalActionFailure(new NotSignedInError());
  }

  // One statement, so both slots are saved or neither is. `user_id` defaults to the caller.
  const { error } = await supabase.from("journal_keys").insert(
    slots.value.map((slot) => ({
      kind: slot.kind,
      wrapped_key: slot.wrappedKey,
      iv: slot.iv,
      salt: slot.salt,
      kdf_params: slot.kdfParams === null ? null : { ...slot.kdfParams },
      credential_id: slot.credentialId,
      label: slot.label,
    })),
  );

  if (error?.code === UNIQUE_VIOLATION_CODE) {
    return toJournalActionFailure(new JournalAlreadySetUpError());
  }

  if (error) {
    return toJournalActionFailure(toJournalWriteFailure(error));
  }

  refresh();

  return ok(null);
}

export { createJournalVault };
