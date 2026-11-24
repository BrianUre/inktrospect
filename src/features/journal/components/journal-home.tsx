"use client";

import {
  Lock,
  LockKeyhole,
  LockKeyholeOpen,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactElement } from "react";

import { Button, buttonVariants } from "@/components/ui/button";

import { useJournalAccess } from "../hooks/use-journal-access";
import { useJournalKey } from "../hooks/use-journal-key";
import type {
  JournalKeySlotInterface,
  PrivateJournalAccessInterface,
  StoredJournalEntryInterface,
} from "../types/journal";
import { JournalEncryptionProgress } from "./journal-encryption-progress";
import { JournalEntryList } from "./journal-entry-list";
import { JournalSecuritySheet } from "./journal-security-sheet";
import { JournalSetup } from "./journal-setup";

interface JournalHomeProps {
  email: string | null;
  slots: JournalKeySlotInterface[];
  entries: StoredJournalEntryInterface[];
}

/** The open journal: actions on top, entries below. */
function JournalHome({
  email,
  slots,
  entries,
}: JournalHomeProps): ReactElement {
  const access = useJournalAccess();
  const [isMakingPrivate, setIsMakingPrivate] = useState(false);

  if (access.mode === "standard" && isMakingPrivate) {
    return (
      <JournalSetup
        userId={access.userId}
        email={email}
        entryCount={entries.length}
        onCancel={() => setIsMakingPrivate(false)}
        onDone={() => setIsMakingPrivate(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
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
            {access.mode === "private" ? (
              <PrivateJournalActions
                access={access}
                email={email}
                slots={slots}
              />
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMakingPrivate(true)}
                data-testid="journal-make-private"
              >
                <ShieldCheck className="size-4" aria-hidden />
                Make it private
              </Button>
            )}
          </div>
        </div>
        <JournalPrivacyNote isPrivate={access.mode === "private"} />
      </div>
      {access.mode === "private" ? (
        <PlainEntriesEncryption access={access} entries={entries} />
      ) : null}
      <JournalEntryList entries={entries} />
    </div>
  );
}

interface PrivateJournalActionsProps {
  access: PrivateJournalAccessInterface;
  email: string | null;
  slots: JournalKeySlotInterface[];
}

function PrivateJournalActions({
  access,
  email,
  slots,
}: PrivateJournalActionsProps): ReactElement {
  const { lock } = useJournalKey({
    userId: access.userId,
    vaultId: access.vaultId,
  });

  return (
    <>
      <JournalSecuritySheet
        userId={access.userId}
        vaultId={access.vaultId}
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
    </>
  );
}

interface JournalPrivacyNoteProps {
  isPrivate: boolean;
}

/** Says plainly who can read the entries, in either mode. */
function JournalPrivacyNote({
  isPrivate,
}: JournalPrivacyNoteProps): ReactElement {
  const Icon = isPrivate ? LockKeyhole : LockKeyholeOpen;

  return (
    <p
      className="flex items-start gap-2 text-sm text-slate-500"
      data-testid="journal-privacy-note"
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      {isPrivate
        ? "Private: entries are encrypted on your device, and only you can read them."
        : "Your entries are tied to your account and hidden from other users, but they aren't encrypted, so whoever runs our servers could read them. Make your journal private to change that."}
    </p>
  );
}

interface PlainEntriesEncryptionProps {
  access: PrivateJournalAccessInterface;
  entries: StoredJournalEntryInterface[];
}

/** Entries written before the journal was made private still need encrypting. */
function PlainEntriesEncryption({
  access,
  entries,
}: PlainEntriesEncryptionProps): ReactElement | null {
  const plainEntryIds = entries
    .filter((entry) => entry.preview.form === "plain")
    .map((entry) => entry.id);

  if (plainEntryIds.length === 0) {
    return null;
  }

  return (
    <JournalEncryptionProgress access={access} plainEntryIds={plainEntryIds} />
  );
}

export { JournalHome };
