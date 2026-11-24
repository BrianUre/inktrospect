"use client";

import { createContext } from "react";

import type { JournalAccessInterface } from "../types/journal";

/**
 * Provided by `JournalGate` once the journal can be read: right away for a
 * standard journal, after unlocking for a private one. What it renders never
 * sees a locked journal.
 */
const JournalAccessContext = createContext<JournalAccessInterface | null>(null);

export { JournalAccessContext };
