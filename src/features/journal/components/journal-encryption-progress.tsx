"use client";

import { LoaderCircle, TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";

import { useEncryptPlainEntries } from "../hooks/use-encrypt-plain-entries";
import type { PrivateJournalAccessInterface } from "../types/journal";

interface JournalEncryptionProgressProps {
  access: PrivateJournalAccessInterface;
  plainEntryIds: string[];
}

/** Encrypts the entries written before the journal was made private, and says how far along it is. */
function JournalEncryptionProgress({
  access,
  plainEntryIds,
}: JournalEncryptionProgressProps): ReactElement {
  const { status, done, total } = useEncryptPlainEntries(access, plainEntryIds);

  if (status === "failed") {
    return (
      <p
        className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        role="status"
        data-testid="journal-encryption-failed"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {total - done === 1
          ? "One entry is"
          : `${total - done} entries are`}{" "}
        still stored unencrypted. We&apos;ll try again next time you open your
        journal.
      </p>
    );
  }

  return (
    <p
      className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
      role="status"
      data-testid="journal-encryption-progress"
    >
      <LoaderCircle
        className="mt-0.5 size-4 shrink-0 animate-spin"
        aria-hidden
      />
      Encrypting the entries you already wrote ({done} of {total}). Keep this
      page open until it&apos;s done.
    </p>
  );
}

export { JournalEncryptionProgress };
