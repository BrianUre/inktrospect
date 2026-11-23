import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getJournalEntries } from "../api/get-journal-entries";
import { getJournalKeys } from "../api/get-journal-keys";
import { getJournalOwner } from "../api/get-journal-owner";
import { JournalGate } from "./journal-gate";
import { JournalHome } from "./journal-home";
import { JournalPreview } from "./journal-preview";

/** The journal page body. Reads the session, so render it inside a `<Suspense>`. */
async function JournalBoard(): Promise<ReactElement> {
  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  // Anyone can open the page; only a signed-in user has a journal.
  if (owner === null) {
    return <JournalPreview returnPath="/journal" />;
  }

  const [keys, entries] = await Promise.all([
    getJournalKeys(supabase, owner.userId),
    getJournalEntries(supabase, owner.userId),
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!keys.ok) {
    throw new Error(keys.error.userMessage);
  }

  if (!entries.ok) {
    throw new Error(entries.error.userMessage);
  }

  return (
    <JournalGate userId={owner.userId} email={owner.email} slots={keys.value}>
      <JournalHome
        email={owner.email}
        slots={keys.value}
        entries={entries.value}
      />
    </JournalGate>
  );
}

export { JournalBoard };
