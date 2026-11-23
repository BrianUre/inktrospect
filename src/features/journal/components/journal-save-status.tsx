import { Check, LockKeyhole } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";

import type { SaveStatus } from "../hooks/use-journal-autosave";

interface JournalSaveStatusProps {
  status: SaveStatus;
  onRetry: () => void;
}

/** Where the entry stands: typing, encrypting and saving, saved, or failed with a retry. */
function JournalSaveStatus({
  status,
  onRetry,
}: JournalSaveStatusProps): ReactElement | null {
  if (status === "idle") {
    return null;
  }

  if (status === "error") {
    return (
      <span
        className="flex items-center gap-2 text-sm text-red-600"
        role="status"
      >
        Not saved
        <Button
          variant="ghost"
          size="sm"
          onClick={onRetry}
          data-testid="journal-save-retry"
        >
          Retry
        </Button>
      </span>
    );
  }

  return (
    <span
      className="flex items-center gap-1.5 text-sm text-slate-400"
      role="status"
      data-testid="journal-save-status"
      data-status={status}
    >
      {status === "saved" ? (
        <>
          <Check className="size-4" aria-hidden />
          Saved
          <LockKeyhole className="size-3.5" aria-label="encrypted" />
        </>
      ) : null}
      {status === "saving" ? "Encrypting and saving…" : null}
      {status === "unsaved" ? "Editing…" : null}
    </span>
  );
}

export { JournalSaveStatus };
