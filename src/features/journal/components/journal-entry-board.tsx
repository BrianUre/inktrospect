import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { getDataAccess } from "@/data-access/server";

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

  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  if (user === null) {
    return <JournalPreview returnPath={`/journal/${id.value}`} />;
  }

  const [keys, entry] = await Promise.all([
    journal.findKeysOf(user.id),
    journal.findEntry(id.value),
  ]);

  if (!keys.ok) {
    throw new Error(keys.error.message);
  }

  if (!entry.ok) {
    throw new Error(entry.error.message);
  }

  // Missing, or someone else's: RLS makes the two look the same.
  if (entry.value === null) {
    notFound();
  }

  return (
    <JournalGate userId={user.id} slots={keys.value}>
      <ExistingJournalEntry key={entry.value.id} entry={entry.value} />
    </JournalGate>
  );
}

export { JournalEntryBoard };
