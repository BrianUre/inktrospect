import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { JournalEntryBoard } from "@/features/journal/components/journal-entry-board";
import { JournalSkeleton } from "@/features/journal/components/journal-skeleton";

import { JournalSiteHeader } from "../journal-site-header";

export const metadata: Metadata = {
  // A private entry's words are encrypted, so the tab can't name it; a standard one's shouldn't show up in a tab either.
  title: "Journal entry — Inktrospect",
};

export default function JournalEntryPage({
  params,
}: PageProps<"/journal/[id]">): ReactElement {
  return (
    <>
      <JournalSiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        <Suspense fallback={<JournalSkeleton />}>
          <EntryLoader params={params} />
        </Suspense>
      </main>
    </>
  );
}

interface EntryLoaderProps {
  params: PageProps<"/journal/[id]">["params"];
}

/** Awaits the route params inside the Suspense boundary, so the header streams first. */
async function EntryLoader({
  params,
}: EntryLoaderProps): Promise<ReactElement> {
  const { id } = await params;

  return <JournalEntryBoard entryId={id} />;
}
