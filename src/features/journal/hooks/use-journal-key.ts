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

/** The journal key for `userId`. A key unlocked by someone who has since signed out never matches. */
function useJournalKey(userId: string): UseJournalKeyInterface {
  const context = use(JournalKeyContext);

  if (context === null) {
    throw new Error("useJournalKey must be used inside a JournalKeyProvider.");
  }

  const key = context.unlocked?.userId === userId ? context.unlocked.key : null;

  return { key, unlock: context.unlock, lock: context.lock };
}

export { useJournalKey };
