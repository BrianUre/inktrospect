import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { JournalBoard } from "@/features/journal/components/journal-board";
import { JournalSkeleton } from "@/features/journal/components/journal-skeleton";

import { JournalSiteHeader } from "./journal-site-header";

export const metadata: Metadata = {
  title: "Journal — Inktrospect",
};

export default function JournalPage(): ReactElement {
  return (
    <>
      <JournalSiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl text-slate-900">Journal</h1>
          <p className="text-slate-500">
            Answer a prompt, write about an idea, or just write.
          </p>
        </div>
        <Suspense fallback={<JournalSkeleton />}>
          <JournalBoard />
        </Suspense>
      </main>
    </>
  );
}
