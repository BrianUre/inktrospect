"use client";

import { Lock, PenLine } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { Button, buttonVariants } from "@/components/ui/button";

import { useJournalKey } from "../hooks/use-journal-key";
import { useUnlockedJournal } from "../hooks/use-unlocked-journal";
import type {
  EncryptedJournalEntryInterface,
  JournalKeySlotInterface,
} from "../types/journal";
import { JournalEntryList } from "./journal-entry-list";
import { JournalSecuritySheet } from "./journal-security-sheet";

interface JournalHomeProps {
  email: string | null;
  slots: JournalKeySlotInterface[];
  entries: EncryptedJournalEntryInterface[];
}

/** The unlocked journal: actions on top, entries below. */
function JournalHome({
  email,
  slots,
  entries,
}: JournalHomeProps): ReactElement {
  const { userId, vaultId } = useUnlockedJournal();
  const { lock } = useJournalKey({ userId, vaultId });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/journal/new"
          className={buttonVariants({ variant: "primary" })}
          data-testid="journal-new-entry"
        >
          <PenLine className="size-4" aria-hidden />
          New entry
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <JournalSecuritySheet
            userId={userId}
            vaultId={vaultId}
            email={email}
            slots={slots}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={lock}
            data-testid="journal-lock"
          >
            <Lock className="size-4" aria-hidden />
            Lock
          </Button>
        </div>
      </div>
      <JournalEntryList entries={entries} />
    </div>
  );
}

export { JournalHome };
