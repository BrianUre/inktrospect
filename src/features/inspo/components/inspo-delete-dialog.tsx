"use client";

import type { ReactElement } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface InspoDeleteDialogProps {
  ideaTitle: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: () => void;
}

function InspoDeleteDialog({
  ideaTitle,
  isOpen,
  onOpenChange,
  onConfirm,
}: InspoDeleteDialogProps): ReactElement {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="inspo-delete-dialog">
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>Delete this idea?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;<span className="break-words">{ideaTitle}</span>&rdquo; will
            be gone for good. If you&apos;ve journaled about it, you can mark it
            done instead.
          </AlertDialogDescription>
        </div>
        <div className="flex justify-end gap-2">
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            data-testid="inspo-delete-confirm"
          >
            Delete
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { InspoDeleteDialog };
