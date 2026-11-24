"use client";

import { ArrowLeft, Fingerprint, KeyRound, LockKeyhole } from "lucide-react";
import { useRef, useState, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { createJournalVault } from "../actions/create-journal-vault";
import { generateJournalKeyBytes } from "../crypto/journal-key";
import { createPasskeySlot, registerPasskey } from "../crypto/passkey";
import { createPassphraseSlot } from "../crypto/passphrase";
import {
  createRecoverySlot,
  generateRecoveryKeyBytes,
} from "../crypto/recovery-key";
import { usePasskeySupport } from "../hooks/use-passkey-support";
import { useJournalKey } from "../hooks/use-journal-key";
import type { NewJournalKeySlotInterface } from "../types/journal";
import { describeDevice } from "../utils/device-label";
import { formatRecoveryKey } from "../utils/recovery-key-format";
import { PassphraseForm } from "./passphrase-form";
import { RecoveryKeyPanel } from "./recovery-key-panel";

type SetupStep = "choose" | "passphrase" | "recovery";

interface JournalSetupProps {
  userId: string;
  email: string | null;
  /** How many entries are already written, to say they'll be encrypted too. */
  entryCount: number;
  onCancel: () => void;
  onDone: () => void;
}

/**
 * Makes a standard journal private: makes the journal key in the browser,
 * protects it with a passkey or a passphrase, shows the recovery key, and
 * only then saves the wrapped copies. Leaving before the end saves nothing.
 * The entries already written are encrypted afterwards, by `JournalHome`.
 */
function JournalSetup({
  userId,
  email,
  entryCount,
  onCancel,
  onDone,
}: JournalSetupProps): ReactElement {
  const isPasskeySupported = usePasskeySupport();
  const { unlock } = useJournalKey({ userId, vaultId: null });
  const [step, setStep] = useState<SetupStep>("choose");
  const [isWorking, setIsWorking] = useState(false);
  const [isRecoveryConfirmed, setIsRecoveryConfirmed] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState<string | null>(null);
  // Kept out of state: secrets have no business in React's render data or dev tools.
  const journalKeyRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const recoveryKeyBytesRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const everydaySlotRef = useRef<NewJournalKeySlotInterface | null>(null);

  function getJournalKey(): Uint8Array<ArrayBuffer> {
    journalKeyRef.current ??= generateJournalKeyBytes();
    return journalKeyRef.current;
  }

  function showRecoveryKey(): void {
    const bytes = generateRecoveryKeyBytes();
    recoveryKeyBytesRef.current = bytes;
    setRecoveryKey(formatRecoveryKey(bytes));
    setStep("recovery");
  }

  async function handlePasskey(): Promise<void> {
    setIsWorking(true);
    const secret = await registerPasskey({
      userId,
      userName: email ?? "Inktrospect journal",
      excludeCredentialIds: [],
    });

    if (!secret.ok) {
      setIsWorking(false);
      toast.error(secret.error.userMessage);
      return;
    }

    everydaySlotRef.current = await createPasskeySlot({
      journalKeyBytes: getJournalKey(),
      userId,
      secret: secret.value,
      label: describeDevice(navigator.userAgent),
    });
    setIsWorking(false);
    showRecoveryKey();
  }

  async function handlePassphrase(passphrase: string): Promise<void> {
    everydaySlotRef.current = await createPassphraseSlot({
      journalKeyBytes: getJournalKey(),
      userId,
      passphrase,
    });
    showRecoveryKey();
  }

  async function handleFinish(): Promise<void> {
    const journalKeyBytes = journalKeyRef.current;
    const recoveryKeyBytes = recoveryKeyBytesRef.current;
    const everydaySlot = everydaySlotRef.current;

    if (
      journalKeyBytes === null ||
      recoveryKeyBytes === null ||
      everydaySlot === null
    ) {
      return;
    }

    setIsWorking(true);
    const recoverySlot = await createRecoverySlot({
      journalKeyBytes,
      userId,
      recoveryKeyBytes,
    });
    let result: Awaited<ReturnType<typeof createJournalVault>>;

    try {
      result = await createJournalVault([recoverySlot, everydaySlot]);
    } catch {
      setIsWorking(false);
      toast.error("We couldn't reach the server. Please try again.");
      return;
    }

    if (!result.ok) {
      setIsWorking(false);
      toast.error(result.error.message);
      return;
    }

    recoveryKeyBytes.fill(0);
    // `unlock` takes ownership of the journal key bytes and wipes them.
    await unlock({
      userId,
      vaultId: result.value.vaultId,
      keyBytes: journalKeyBytes,
    });
    journalKeyRef.current = null;
    toast.success("Your journal is private");
    onDone();
  }

  if (step === "recovery" && recoveryKey !== null) {
    return (
      <SetupCard
        icon={<KeyRound className="size-6" aria-hidden />}
        title="Save your recovery key"
        description="If you ever lose your passkey or forget your passphrase, this key is the only way back into your journal. We can't recover it for you: we never see it."
      >
        <RecoveryKeyPanel
          recoveryKey={recoveryKey}
          isConfirmed={isRecoveryConfirmed}
          onConfirmedChange={setIsRecoveryConfirmed}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={handleFinish}
            disabled={!isRecoveryConfirmed}
            isLoading={isWorking}
            data-testid="journal-setup-finish"
          >
            Make my journal private
          </Button>
          <CancelButton onClick={onCancel} isDisabled={isWorking} />
        </div>
      </SetupCard>
    );
  }

  if (step === "passphrase") {
    return (
      <SetupCard
        icon={<LockKeyhole className="size-6" aria-hidden />}
        title="Choose a passphrase"
        description="You'll type it to unlock your journal. It never leaves this device, so we can't reset it. You'll also get a recovery key in the next step."
      >
        <PassphraseForm submitLabel="Continue" onSubmit={handlePassphrase} />
        <BackButton onClick={() => setStep("choose")} />
      </SetupCard>
    );
  }

  return (
    <SetupCard
      icon={<LockKeyhole className="size-6" aria-hidden />}
      title="Make your journal private"
      description="Entries will be encrypted on this device before they're saved. Only you can read them: not us, and not anyone with access to our servers. You'll unlock your journal with a passkey or a passphrase, and keep a recovery key in case you lose them. Lose all of them and nobody can recover your entries."
    >
      <div className="flex flex-col items-start gap-3">
        {isPasskeySupported === true ? (
          <Button
            onClick={handlePasskey}
            isLoading={isWorking}
            data-testid="journal-setup-passkey"
          >
            <Fingerprint className="size-4" aria-hidden />
            Use a passkey
          </Button>
        ) : null}
        <Button
          variant={isPasskeySupported === true ? "ghost" : "primary"}
          onClick={() => setStep("passphrase")}
          disabled={isWorking}
          data-testid="journal-setup-passphrase"
        >
          <KeyRound className="size-4" aria-hidden />
          {isPasskeySupported === true
            ? "Use a passphrase instead"
            : "Choose a passphrase"}
        </Button>
      </div>
      {isPasskeySupported === true ? (
        <p className="text-sm text-slate-500">
          A passkey unlocks with Face ID, a fingerprint or your device PIN, and
          syncs to your other devices through your password manager.
        </p>
      ) : null}
      {entryCount > 0 ? (
        <p className="text-sm text-slate-500">
          The {entryCount === 1 ? "entry" : `${entryCount} entries`} you already
          wrote will be encrypted too.
        </p>
      ) : null}
      <CancelButton onClick={onCancel} isDisabled={isWorking} />
    </SetupCard>
  );
}

interface SetupCardProps {
  icon: ReactElement;
  title: string;
  description: string;
  children: ReactNode;
}

function SetupCard({
  icon,
  title,
  description,
  children,
}: SetupCardProps): ReactElement {
  return (
    <section
      className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      data-testid="journal-setup"
    >
      <div className="flex flex-col gap-3">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          {icon}
        </span>
        <h2 className="font-display text-2xl text-slate-900">{title}</h2>
        <p className="text-slate-600">{description}</p>
      </div>
      {children}
    </section>
  );
}

interface BackButtonProps {
  onClick: () => void;
}

function BackButton({ onClick }: BackButtonProps): ReactElement {
  return (
    <Button variant="ghost" size="sm" onClick={onClick} className="self-start">
      <ArrowLeft className="size-4" aria-hidden />
      Back
    </Button>
  );
}

interface CancelButtonProps extends BackButtonProps {
  isDisabled?: boolean;
}

function CancelButton({
  onClick,
  isDisabled = false,
}: CancelButtonProps): ReactElement {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      disabled={isDisabled}
      className="self-start"
      data-testid="journal-setup-cancel"
    >
      Cancel
    </Button>
  );
}

export { JournalSetup };
