import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getJournalKeys } from "../api/get-journal-keys";
import { getJournalOwner } from "../api/get-journal-owner";
import { JournalGate } from "./journal-gate";
import { JournalPreview } from "./journal-preview";
import { NewJournalEntry } from "./new-journal-entry";

interface JournalNewBoardProps {
  /** Marks an Inspo idea as done, for entries that answer one. */
  markIdeaDone: ((ideaId: number) => Promise<{ ok: boolean }>) | null;
}

/** A new entry. Reads the session, so render it inside a `<Suspense>`. */
async function JournalNewBoard({
  markIdeaDone,
}: JournalNewBoardProps): Promise<ReactElement> {
  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  // What the entry answers lives in the fragment, which never reaches the server,
  // so sign-in returns to a blank entry.
  if (owner === null) {
    return <JournalPreview returnPath="/journal/new" />;
  }

  const keys = await getJournalKeys(supabase, owner.userId);

  if (!keys.ok) {
    throw new Error(keys.error.userMessage);
  }

  return (
    <JournalGate userId={owner.userId} email={owner.email} slots={keys.value}>
      <NewJournalEntry markIdeaDone={markIdeaDone} />
    </JournalGate>
  );
}

export { JournalNewBoard };
