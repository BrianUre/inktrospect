import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getJournalKeys } from "../api/get-journal-keys";
import { getJournalOwner } from "../api/get-journal-owner";
import type { JournalEntrySource } from "../types/journal";
import { JournalGate } from "./journal-gate";
import { JournalPreview } from "./journal-preview";
import { NewJournalEntry } from "./new-journal-entry";

interface JournalNewBoardProps {
  source: JournalEntrySource | null;
  markSourceDone: (() => Promise<{ ok: boolean }>) | null;
  /** Where sign-in should return to, with the prompt or idea still chosen. */
  returnPath: string;
}

/** A new entry. Reads the session, so render it inside a `<Suspense>`. */
async function JournalNewBoard({
  source,
  markSourceDone,
  returnPath,
}: JournalNewBoardProps): Promise<ReactElement> {
  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return <JournalPreview returnPath={returnPath} />;
  }

  const keys = await getJournalKeys(supabase, owner.userId);

  if (!keys.ok) {
    throw new Error(keys.error.userMessage);
  }

  return (
    <JournalGate userId={owner.userId} email={owner.email} slots={keys.value}>
      <NewJournalEntry source={source} markSourceDone={markSourceDone} />
    </JournalGate>
  );
}

export { JournalNewBoard };
