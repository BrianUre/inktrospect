"use client";

import { use } from "react";

import {
  UnlockedJournalContext,
  type UnlockedJournalInterface,
} from "../components/unlocked-journal-context";

/** The unlocked journal. Only for components rendered inside `JournalGate`. */
function useUnlockedJournal(): UnlockedJournalInterface {
  const unlocked = use(UnlockedJournalContext);

  if (unlocked === null) {
    throw new Error("useUnlockedJournal must be used inside a JournalGate.");
  }

  return unlocked;
}

export { useUnlockedJournal };
