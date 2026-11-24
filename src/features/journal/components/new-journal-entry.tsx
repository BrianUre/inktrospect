"use client";

import { CircleCheck } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { useNewEntrySource } from "../hooks/use-new-entry-source";
import type { JournalEntrySource } from "../types/journal";
import { JournalEditorSkeleton } from "./journal-editor";
import { JournalEntryView } from "./journal-entry-view";

type MarkIdeaDone = (ideaId: number) => Promise<{ ok: boolean }>;

interface NewJournalEntryProps {
  /** Marks an Inspo idea as done. Wired in by the page, since the journal doesn't know Inspo. */
  markIdeaDone: MarkIdeaDone | null;
}

/** A blank entry, answering whatever the address's fragment names. */
function NewJournalEntry({ markIdeaDone }: NewJournalEntryProps): ReactElement {
  const sourceState = useNewEntrySource();
  // Next.js keeps this page alive (hidden) after navigating away, state and
  // all. Once the entry is saved it's finished as a *new* entry: the next
  // visit must start a fresh one, not keep writing over it.
  const [draftNumber, setDraftNumber] = useState(0);
  const isSavedRef = useRef(false);

  useLayoutEffect(() => {
    return () => {
      if (isSavedRef.current) {
        isSavedRef.current = false;
        setDraftNumber((number) => number + 1);
      }
    };
  }, []);

  if (!sourceState.isResolved) {
    return <JournalEditorSkeleton />;
  }

  return (
    <NewJournalEntryEditor
      key={draftNumber}
      source={sourceState.source}
      markIdeaDone={markIdeaDone}
      onSaved={() => {
        isSavedRef.current = true;
      }}
    />
  );
}

interface NewJournalEntryEditorProps {
  source: JournalEntrySource | null;
  markIdeaDone: MarkIdeaDone | null;
  /** Called once the entry exists on the server. */
  onSaved: () => void;
}

/** Its id is made here, because the ciphertext is bound to it before it's ever saved. */
function NewJournalEntryEditor({
  source,
  markIdeaDone,
  onSaved,
}: NewJournalEntryEditorProps): ReactElement {
  const [entryId] = useState(() => crypto.randomUUID());
  const [createdAt] = useState(() => new Date().toISOString());
  const [isIdeaDone, setIsIdeaDone] = useState(false);
  const [isMarking, setIsMarking] = useState(false);
  const ideaId = source?.type === "inspo" ? source.ideaId : null;

  // Once saved, the address becomes the entry's own, so reloading opens it
  // instead of a new one. The fragment stays: it's what this entry answers.
  function handleCreated(): void {
    onSaved();
    window.history.replaceState(
      null,
      "",
      `/journal/${entryId}${window.location.hash}`,
    );
  }

  async function handleMarkIdeaDone(): Promise<void> {
    if (markIdeaDone === null || ideaId === null) {
      return;
    }

    setIsMarking(true);
    let isDone = false;

    try {
      isDone = (await markIdeaDone(ideaId)).ok;
    } catch {
      isDone = false;
    }

    setIsMarking(false);

    if (!isDone) {
      toast.error("We couldn't update the idea. Try again from Inspo.");
      return;
    }

    setIsIdeaDone(true);
  }

  function renderAfterSave(): ReactElement | null {
    if (markIdeaDone === null || ideaId === null) {
      return null;
    }

    if (isIdeaDone) {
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
        onClick={handleMarkIdeaDone}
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
