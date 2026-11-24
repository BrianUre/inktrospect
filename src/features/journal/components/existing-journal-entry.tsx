"use client";

import type { ReactElement } from "react";

import { useEntryBody } from "../hooks/use-entry-body";
import type { StoredJournalEntryWithBodyInterface } from "../types/journal";
import { JournalEditorSkeleton } from "./journal-editor";
import { JournalEntryView } from "./journal-entry-view";

interface ExistingJournalEntryProps {
  entry: StoredJournalEntryWithBodyInterface;
}

function ExistingJournalEntry({
  entry,
}: ExistingJournalEntryProps): ReactElement {
  const body = useEntryBody(entry);

  if (body.status === "reading") {
    return <JournalEditorSkeleton />;
  }

  if (body.status === "failed") {
    return (
      <p
        className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700"
        role="alert"
      >
        {body.message}
      </p>
    );
  }

  return (
    <JournalEntryView
      entryId={entry.id}
      source={body.body.source}
      initialDocument={body.body.document}
      createdAt={entry.createdAt}
      isPersisted
    />
  );
}

export { ExistingJournalEntry };
