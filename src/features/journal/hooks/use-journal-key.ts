"use client";

import { use } from "react";

import {
  JournalKeyContext,
  type JournalKeyContextInterface,
} from "../components/journal-key-provider";

interface UseJournalKeyInterface {
  /** The journal key when it's unlocked for this user; `null` while locked. */
  key: CryptoKey | null;
  unlock: JournalKeyContextInterface["unlock"];
  lock: JournalKeyContextInterface["lock"];
}

interface UseJournalKeyOptions {
  userId: string;
  /** The current journal's recovery slot id; see `JournalKeyProvider`. */
  vaultId: string | null;
}

/**
 * The journal key for this user and journal. A key unlocked by someone who
 * has since signed out, or for a journal since reset, never matches.
 */
function useJournalKey({
  userId,
  vaultId,
}: UseJournalKeyOptions): UseJournalKeyInterface {
  const context = use(JournalKeyContext);

  if (context === null) {
    throw new Error("useJournalKey must be used inside a JournalKeyProvider.");
  }

  const unlocked = context.unlocked;
  const isMatch =
    unlocked !== null &&
    unlocked.userId === userId &&
    unlocked.vaultId === vaultId;
  const key = isMatch ? unlocked.key : null;

  return { key, unlock: context.unlock, lock: context.lock };
}

export { useJournalKey };
