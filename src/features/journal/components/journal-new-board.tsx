import type { ReactElement } from "react";

import { getDataAccess } from "@/data-access/server";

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
  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  // What the entry answers lives in the fragment, which never reaches the server,
  // so sign-in returns to a blank entry.
  if (user === null) {
    return <JournalPreview returnPath="/journal/new" />;
  }

  const keys = await journal.findKeysOf(user.id);

  if (!keys.ok) {
    throw new Error(keys.error.message);
  }

  return (
    <JournalGate userId={user.id} slots={keys.value}>
      <NewJournalEntry markIdeaDone={markIdeaDone} />
    </JournalGate>
  );
}

export { JournalNewBoard };
