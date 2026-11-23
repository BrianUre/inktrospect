import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getJournalEntry } from "../api/get-journal-entry";
import { getJournalKeys } from "../api/get-journal-keys";
import { getJournalOwner } from "../api/get-journal-owner";
import { parseJournalId } from "../utils/journal-input";
import { ExistingJournalEntry } from "./existing-journal-entry";
import { JournalGate } from "./journal-gate";
import { JournalPreview } from "./journal-preview";

interface JournalEntryBoardProps {
  entryId: string;
}

/** One entry, opened for writing. Reads the session, so render it inside a `<Suspense>`. */
async function JournalEntryBoard({
  entryId,
}: JournalEntryBoardProps): Promise<ReactElement> {
  const id = parseJournalId(entryId);

  if (!id.ok) {
    notFound();
  }

  const supabase = await createClient();
  const owner = await getJournalOwner(supabase);

  if (owner === null) {
    return <JournalPreview returnPath={`/journal/${id.value}`} />;
  }

  const [keys, entry] = await Promise.all([
    getJournalKeys(supabase, owner.userId),
    getJournalEntry(supabase, id.value),
  ]);

  if (!keys.ok) {
    throw new Error(keys.error.userMessage);
  }

  if (!entry.ok) {
    throw new Error(entry.error.userMessage);
  }

  // Missing, or someone else's: RLS makes the two look the same.
  if (entry.value === null) {
    notFound();
  }

  return (
    <JournalGate userId={owner.userId} email={owner.email} slots={keys.value}>
      <ExistingJournalEntry key={entry.value.id} entry={entry.value} />
    </JournalGate>
  );
}

export { JournalEntryBoard };
