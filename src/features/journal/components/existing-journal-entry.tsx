"use client";

import type { ReactElement } from "react";

import { useDecryptedEntry } from "../hooks/use-decrypted-entry";
import type { EncryptedJournalEntryBodyInterface } from "../types/journal";
import { JournalEditorSkeleton } from "./journal-editor";
import { JournalEntryView } from "./journal-entry-view";

interface ExistingJournalEntryProps {
  entry: EncryptedJournalEntryBodyInterface;
}

function ExistingJournalEntry({
  entry,
}: ExistingJournalEntryProps): ReactElement {
  const decrypted = useDecryptedEntry(entry);

  if (decrypted.status === "decrypting") {
    return <JournalEditorSkeleton />;
  }

  if (decrypted.status === "failed") {
    return (
      <p
        className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700"
        role="alert"
      >
        {decrypted.message}
      </p>
    );
  }

  return (
    <JournalEntryView
      entryId={entry.id}
      source={decrypted.body.source}
      initialDocument={decrypted.body.document}
      createdAt={entry.createdAt}
      isPersisted
    />
  );
}

export { ExistingJournalEntry };
