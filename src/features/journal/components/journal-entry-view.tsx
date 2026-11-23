"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";

import { deleteJournalEntry } from "../actions/delete-journal-entry";
import { useJournalAutosave } from "../hooks/use-journal-autosave";
import type { JournalDocument, JournalEntrySource } from "../types/journal";
import { formatEntryDay } from "../utils/journal-date";
import { JournalEditor } from "./journal-editor";
import { JournalEntryDeleteDialog } from "./journal-entry-delete-dialog";
import { JournalSaveStatus } from "./journal-save-status";
import { JournalSourceQuote } from "./journal-source-quote";

interface JournalEntryViewProps {
  entryId: string;
  source: JournalEntrySource | null;
  initialDocument: JournalDocument | null;
  /** When the entry was written; a new entry shows today. */
  createdAt: string;
  isPersisted: boolean;
  onCreated?: () => void;
  /** Shown under the source once the entry is saved, e.g. "mark this idea as done". */
  renderAfterSave?: () => ReactNode;
}

/** An entry open for writing: what it answers, the editor, and autosave. */
function JournalEntryView({
  entryId,
  source,
  initialDocument,
  createdAt,
  isPersisted,
  onCreated,
  renderAfterSave,
}: JournalEntryViewProps): ReactElement {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { status, isCreated, scheduleSave, retry } = useJournalAutosave({
    entryId,
    source,
    isPersisted,
    onCreated,
  });

  async function handleDelete(): Promise<void> {
    if (isCreated) {
      const result = await deleteJournalEntry(entryId);

      if (!result.ok) {
        toast.error(result.error.message);
        return;
      }

      toast.success("Entry deleted");
    }

    router.push("/journal");
  }

  return (
    <article className="flex flex-col gap-6" data-testid="journal-entry-view">
      <div className="flex items-center gap-2">
        <Link
          href="/journal"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
          data-testid="journal-back"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Journal
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <JournalSaveStatus status={status} onRetry={retry} />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsDeleteOpen(true)}
            aria-label="Delete entry"
            title="Delete entry"
            data-testid="journal-entry-delete"
          >
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-slate-500">
          {formatEntryDay(createdAt)}
        </p>
        {source === null ? null : <JournalSourceQuote source={source} />}
        {isCreated ? renderAfterSave?.() : null}
      </div>

      <JournalEditor
        initialDocument={initialDocument}
        onChange={scheduleSave}
      />

      <JournalEntryDeleteDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={() => void handleDelete()}
      />
    </article>
  );
}

export { JournalEntryView };
