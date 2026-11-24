"use client";

import { useState, type ReactElement } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { resetJournal } from "../actions/reset-journal";

/** Typed out, so nobody erases a journal by clicking through. */
const CONFIRMATION_WORD = "DELETE";

/** For a user who lost every way in: erase the journal and start a new one. */
function JournalResetDialog(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  async function handleReset(): Promise<void> {
    setIsResetting(true);
    const result = await resetJournal();
    setIsResetting(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }

    setIsOpen(false);
    toast.success("Your journal was erased. You can start writing again.");
  }

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(nextIsOpen) => {
        setIsOpen(nextIsOpen);
        setConfirmation("");
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" data-testid="journal-reset-open">
          Lost every way in?
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-testid="journal-reset-dialog">
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>Erase your journal?</AlertDialogTitle>
          <AlertDialogDescription>
            Without your passkey, passphrase or recovery key, nobody can read
            your entries, us included. Erasing deletes every entry for good and
            lets you start again with an empty journal.
          </AlertDialogDescription>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="journal-reset-confirmation">
            Type {CONFIRMATION_WORD} to confirm
          </Label>
          <Input
            id="journal-reset-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            data-testid="journal-reset-confirmation"
          />
        </div>
        <div className="flex justify-end gap-2">
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              // Stay open until the reset is done, so a failure can be shown here.
              event.preventDefault();
              void handleReset();
            }}
            disabled={confirmation !== CONFIRMATION_WORD || isResetting}
            data-testid="journal-reset-confirm"
          >
            Erase everything
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { JournalResetDialog };
