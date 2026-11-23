import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { JournalSkeleton } from "@/features/journal/components/journal-skeleton";

import { JournalSiteHeader } from "../journal-site-header";
import { NewEntryLoader } from "./new-entry-loader";

export const metadata: Metadata = {
  title: "New entry — Inktrospect",
};

export default function NewJournalEntryPage({
  searchParams,
}: PageProps<"/journal/new">): ReactElement {
  return (
    <>
      <JournalSiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        <Suspense fallback={<JournalSkeleton />}>
          <NewEntryLoader searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
