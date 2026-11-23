"use client";

import {
  Fingerprint,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useRef, useState, type ReactElement } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { addJournalKey } from "../actions/add-journal-key";
import { deleteJournalKey } from "../actions/delete-journal-key";
import { replaceJournalKey } from "../actions/replace-journal-key";
import { createPasskeySlot, registerPasskey } from "../crypto/passkey";
import { createPassphraseSlot } from "../crypto/passphrase";
import {
  createRecoverySlot,
  generateRecoveryKeyBytes,
} from "../crypto/recovery-key";
import { usePasskeySupport } from "../hooks/use-passkey-support";
import type {
  JournalActionResult,
  JournalKeySlotInterface,
} from "../types/journal";
import { describeDevice } from "../utils/device-label";
import { formatEntryDay } from "../utils/journal-date";
import { formatRecoveryKey } from "../utils/recovery-key-format";
import { JournalUnlock } from "./journal-unlock";
import { PassphraseForm } from "./passphrase-form";
import { RecoveryKeyPanel } from "./recovery-key-panel";

type SheetView = "list" | "passphrase" | "recovery";

interface JournalSecuritySheetProps {
  userId: string;
  email: string | null;
  slots: JournalKeySlotInterface[];
}

const KIND_ICONS = {
  recovery: KeyRound,
  passphrase: LockKeyhole,
  passkey: Fingerprint,
} as const;

function getSlotName(slot: JournalKeySlotInterface): string {
  if (slot.kind === "passkey") {
    return slot.label ?? "Passkey";
  }

  return slot.kind === "recovery" ? "Recovery key" : "Passphrase";
}

/**
 * Manages the ways to unlock the journal. Asks for an existing method first:
 * new slots need the raw journal key, which the unlocked session deliberately
 * can't read back, and it stops someone at an unlocked device from adding
 * their own way in.
 */
function JournalSecuritySheet({
  userId,
  email,
  slots,
}: JournalSecuritySheetProps): ReactElement {
  const isPasskeySupported = usePasskeySupport();
  const [isOpen, setIsOpen] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [view, setView] = useState<SheetView>("list");
  const [isWorking, setIsWorking] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState<string | null>(null);
  const [isRecoveryConfirmed, setIsRecoveryConfirmed] = useState(false);
  const journalKeyRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const recoveryKeyBytesRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const passphraseSlot =
    slots.find((slot) => slot.kind === "passphrase") ?? null;
  const everydaySlotCount = slots.filter(
    (slot) => slot.kind !== "recovery",
  ).length;

  function wipeSecrets(): void {
    journalKeyRef.current?.fill(0);
    journalKeyRef.current = null;
    recoveryKeyBytesRef.current?.fill(0);
    recoveryKeyBytesRef.current = null;
  }

  function handleOpenChange(nextIsOpen: boolean): void {
    setIsOpen(nextIsOpen);

    if (!nextIsOpen) {
      wipeSecrets();
      setIsVerified(false);
      setView("list");
      setRecoveryKey(null);
      setIsRecoveryConfirmed(false);
    }
  }

  function handleVerified(keyBytes: Uint8Array<ArrayBuffer>): void {
    journalKeyRef.current = keyBytes;
    setIsVerified(true);
  }

  function finish(
    result: JournalActionResult<null>,
    successMessage: string,
  ): void {
    setIsWorking(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }

    setView("list");
    toast.success(successMessage);
  }

  async function handleAddPasskey(): Promise<void> {
    const journalKeyBytes = journalKeyRef.current;

    if (journalKeyBytes === null) {
      return;
    }

    setIsWorking(true);
    const secret = await registerPasskey({
      userId,
      userName: email ?? "Inktrospect journal",
      excludeCredentialIds: slots.flatMap((slot) =>
        slot.credentialId === null ? [] : [slot.credentialId],
      ),
    });

    if (!secret.ok) {
      setIsWorking(false);
      toast.error(secret.error.userMessage);
      return;
    }

    const slot = await createPasskeySlot({
      journalKeyBytes,
      userId,
      secret: secret.value,
      label: describeDevice(navigator.userAgent),
    });
    finish(await addJournalKey(slot), "Passkey added");
  }

  async function handlePassphrase(passphrase: string): Promise<void> {
    const journalKeyBytes = journalKeyRef.current;

    if (journalKeyBytes === null) {
      return;
    }

    setIsWorking(true);
    const slot = await createPassphraseSlot({
      journalKeyBytes,
      userId,
      passphrase,
    });
    const result =
      passphraseSlot === null
        ? await addJournalKey(slot)
        : await replaceJournalKey(slot);
    finish(
      result,
      passphraseSlot === null ? "Passphrase added" : "Passphrase changed",
    );
  }

  function handleNewRecoveryKey(): void {
    const bytes = generateRecoveryKeyBytes();
    recoveryKeyBytesRef.current = bytes;
    setRecoveryKey(formatRecoveryKey(bytes));
    setIsRecoveryConfirmed(false);
    setView("recovery");
  }

  async function handleSaveRecoveryKey(): Promise<void> {
    const journalKeyBytes = journalKeyRef.current;
    const recoveryKeyBytes = recoveryKeyBytesRef.current;

    if (journalKeyBytes === null || recoveryKeyBytes === null) {
      return;
    }

    setIsWorking(true);
    const slot = await createRecoverySlot({
      journalKeyBytes,
      userId,
      recoveryKeyBytes,
    });
    recoveryKeyBytes.fill(0);
    recoveryKeyBytesRef.current = null;
    setRecoveryKey(null);
    finish(
      await replaceJournalKey(slot),
      "New recovery key saved. The old one no longer works.",
    );
  }

  async function handleRemove(slot: JournalKeySlotInterface): Promise<void> {
    setIsWorking(true);
    finish(
      await deleteJournalKey(slot.id),
      slot.kind === "passkey" ? "Passkey removed" : "Passphrase removed",
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" data-testid="journal-security-open">
          <ShieldCheck className="size-4" aria-hidden />
          Unlock methods
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-full gap-6 overflow-y-auto p-6 data-[side=right]:sm:max-w-md"
        data-testid="journal-security"
      >
        <div className="flex flex-col gap-1 pr-8">
          <SheetTitle className="font-display text-2xl text-slate-900">
            Unlock methods
          </SheetTitle>
          <SheetDescription>
            Every method opens the same encrypted journal. Keep at least two, so
            losing one device never locks you out.
          </SheetDescription>
        </div>

        {!isVerified ? (
          <JournalUnlock
            userId={userId}
            slots={slots}
            onUnlocked={handleVerified}
            title="Confirm it's you"
            description="Unlock once more to change how your journal is protected."
          />
        ) : null}

        {isVerified && view === "list" ? (
          <div className="flex flex-col gap-6">
            <ul
              className="flex flex-col gap-2"
              aria-label="Your unlock methods"
            >
              {slots.map((slot) => {
                const Icon = KIND_ICONS[slot.kind];
                const name = getSlotName(slot);
                const canRemove =
                  slot.kind !== "recovery" && everydaySlotCount > 1;

                return (
                  <li
                    key={slot.id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3"
                    data-testid="journal-key-slot"
                  >
                    <Icon
                      className="size-5 shrink-0 text-slate-500"
                      aria-hidden
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium text-slate-900">
                        {name}
                      </span>
                      <span className="text-xs text-slate-500">
                        Added {formatEntryDay(slot.createdAt)}
                      </span>
                    </div>
                    {canRemove ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => void handleRemove(slot)}
                        disabled={isWorking}
                        aria-label={`Remove ${name}`}
                        title={`Remove ${name}`}
                        data-testid="journal-key-slot-remove"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col items-start gap-2">
              {isPasskeySupported === true ? (
                <Button
                  variant="outline"
                  onClick={handleAddPasskey}
                  isLoading={isWorking}
                  data-testid="journal-security-add-passkey"
                >
                  <Fingerprint className="size-4" aria-hidden />
                  Add a passkey
                </Button>
              ) : null}
              <Button
                variant="outline"
                onClick={() => setView("passphrase")}
                disabled={isWorking}
                data-testid="journal-security-passphrase"
              >
                <LockKeyhole className="size-4" aria-hidden />
                {passphraseSlot === null
                  ? "Add a passphrase"
                  : "Change passphrase"}
              </Button>
              <Button
                variant="outline"
                onClick={handleNewRecoveryKey}
                disabled={isWorking}
                data-testid="journal-security-recovery"
              >
                <KeyRound className="size-4" aria-hidden />
                Create a new recovery key
              </Button>
            </div>
          </div>
        ) : null}

        {isVerified && view === "passphrase" ? (
          <div className="flex flex-col gap-4">
            <PassphraseForm
              submitLabel={
                passphraseSlot === null ? "Add passphrase" : "Change passphrase"
              }
              onSubmit={handlePassphrase}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView("list")}
              className="self-start"
            >
              Cancel
            </Button>
          </div>
        ) : null}

        {isVerified && view === "recovery" && recoveryKey !== null ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              Your old recovery key stops working as soon as you save this one.
            </p>
            <RecoveryKeyPanel
              recoveryKey={recoveryKey}
              isConfirmed={isRecoveryConfirmed}
              onConfirmedChange={setIsRecoveryConfirmed}
            />
            <div className="flex gap-2">
              <Button
                onClick={handleSaveRecoveryKey}
                disabled={!isRecoveryConfirmed}
                isLoading={isWorking}
                data-testid="journal-security-recovery-save"
              >
                Save new recovery key
              </Button>
              <Button
                variant="ghost"
                onClick={() => setView("list")}
                disabled={isWorking}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export { JournalSecuritySheet };
