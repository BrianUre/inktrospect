"use client";

import { CircleCheck } from "lucide-react";
import { useState, type ReactElement } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import type { JournalEntrySource } from "../types/journal";
import { JournalEntryView } from "./journal-entry-view";

interface NewJournalEntryProps {
  source: JournalEntrySource | null;
  /** Marks the Inspo idea this entry answers as done. Bound to the idea on the server. */
  markSourceDone: (() => Promise<{ ok: boolean }>) | null;
}

/** A blank entry. Its id is made here, because the ciphertext is bound to it before it's ever saved. */
function NewJournalEntry({
  source,
  markSourceDone,
}: NewJournalEntryProps): ReactElement {
  const [entryId] = useState(() => crypto.randomUUID());
  const [createdAt] = useState(() => new Date().toISOString());
  const [isSourceDone, setIsSourceDone] = useState(false);
  const [isMarking, setIsMarking] = useState(false);

  // Once saved, the address becomes the entry's own, so reloading opens it instead of a new one.
  function handleCreated(): void {
    window.history.replaceState(null, "", `/journal/${entryId}`);
  }

  async function handleMarkSourceDone(): Promise<void> {
    if (markSourceDone === null) {
      return;
    }

    setIsMarking(true);
    const result = await markSourceDone();
    setIsMarking(false);

    if (!result.ok) {
      toast.error("We couldn't update the idea. Try again from Inspo.");
      return;
    }

    setIsSourceDone(true);
  }

  function renderAfterSave(): ReactElement | null {
    if (markSourceDone === null) {
      return null;
    }

    if (isSourceDone) {
      return (
        <p className="flex items-center gap-2 text-sm text-emerald-700">
          <CircleCheck className="size-4" aria-hidden />
          Marked as done in Inspo
        </p>
      );
    }

    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleMarkSourceDone}
        isLoading={isMarking}
        className="self-start"
        data-testid="journal-mark-source-done"
      >
        <CircleCheck className="size-4" aria-hidden />
        Mark the idea as done
      </Button>
    );
  }

  return (
    <JournalEntryView
      entryId={entryId}
      source={source}
      initialDocument={null}
      createdAt={createdAt}
      isPersisted={false}
      onCreated={handleCreated}
      renderAfterSave={renderAfterSave}
    />
  );
}

export { NewJournalEntry };
