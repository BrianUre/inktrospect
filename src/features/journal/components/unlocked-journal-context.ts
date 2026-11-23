"use client";

import { createContext } from "react";

interface UnlockedJournalInterface {
  userId: string;
  key: CryptoKey;
}

/** Provided by `JournalGate` once the journal is unlocked, so what it renders never sees a missing key. */
const UnlockedJournalContext = createContext<UnlockedJournalInterface | null>(
  null,
);

export { UnlockedJournalContext };
export type { UnlockedJournalInterface };
