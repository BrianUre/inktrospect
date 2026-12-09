import type { ReactElement } from "react";

import { getDataAccess } from "@/data-access/server";

import { JournalGate } from "./journal-gate";
import { JournalHome } from "./journal-home";
import { JournalPreview } from "./journal-preview";

/** The journal page body. Reads the session, so render it inside a `<Suspense>`. */
async function JournalBoard(): Promise<ReactElement> {
  const { session, journal } = await getDataAccess();
  const user = await session.findSignedInUser();

  // Anyone can open the page; only a signed-in user has a journal.
  if (user === null) {
    return <JournalPreview returnPath="/journal" />;
  }

  const [keys, entries] = await Promise.all([
    journal.findKeysOf(user.id),
    journal.findEntriesOf(user.id),
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!keys.ok) {
    throw new Error(keys.error.message);
  }

  if (!entries.ok) {
    throw new Error(entries.error.message);
  }

  return (
    <JournalGate userId={user.id} slots={keys.value}>
      <JournalHome
        email={user.email}
        slots={keys.value}
        entries={entries.value}
      />
    </JournalGate>
  );
}

export { JournalBoard };
