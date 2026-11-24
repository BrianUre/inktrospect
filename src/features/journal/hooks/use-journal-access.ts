"use client";

import { use } from "react";

import { JournalAccessContext } from "../components/journal-access-context";
import type { JournalAccessInterface } from "../types/journal";

/** The open journal, standard or unlocked. Only for components rendered inside `JournalGate`. */
function useJournalAccess(): JournalAccessInterface {
  const access = use(JournalAccessContext);

  if (access === null) {
    throw new Error("useJournalAccess must be used inside a JournalGate.");
  }

  return access;
}

export { useJournalAccess };
