import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { completeInspoIdea } from "@/features/inspo/actions/complete-inspo-idea";
import { JournalNewBoard } from "@/features/journal/components/journal-new-board";
import { JournalSkeleton } from "@/features/journal/components/journal-skeleton";

import { JournalSiteHeader } from "../journal-site-header";

export const metadata: Metadata = {
  title: "New entry — Inktrospect",
};

/**
 * Opened from a prompt (`#prompt=&lang=&text=`) or an Inspo idea
 * (`#inspo=&text=`). The fragment stays in the browser; the journal reads it.
 * The page wires in Inspo's action, so the journal can offer to mark an idea
 * as done without depending on Inspo.
 */
export default function NewJournalEntryPage(): ReactElement {
  return (
    <>
      <JournalSiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        <Suspense fallback={<JournalSkeleton />}>
          <JournalNewBoard markIdeaDone={completeInspoIdea} />
        </Suspense>
      </main>
    </>
  );
}
