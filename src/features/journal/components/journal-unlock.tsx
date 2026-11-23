"use client";

import { Fingerprint, KeyRound, LockKeyhole } from "lucide-react";
import {
  useId,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Result } from "@/types/result";

import { unlockWithPasskey } from "../crypto/passkey";
import { unlockWithPassphrase } from "../crypto/passphrase";
import { unlockWithRecoveryKey } from "../crypto/recovery-key";
import { usePasskeySupport } from "../hooks/use-passkey-support";
import type { JournalKeySlotInterface } from "../types/journal";
import { parseRecoveryKey } from "../utils/recovery-key-format";

type UnlockMethod = "passkey" | "passphrase" | "recovery";

interface UnlockErrorInterface {
  userMessage: string;
}

interface JournalUnlockProps {
  userId: string;
  slots: JournalKeySlotInterface[];
  /** Receives the raw journal key; the receiver is responsible for wiping it. */
  onUnlocked: (
    keyBytes: Uint8Array<ArrayBuffer>,
    method: UnlockMethod,
  ) => Promise<void> | void;
  title?: string;
  description?: string;
  /** Shown under the methods: the reset link on the lock screen. */
  footer?: ReactNode;
}

/** Opens the journal key with whichever methods the user has: passkey first, then passphrase, then recovery key. */
function JournalUnlock({
  userId,
  slots,
  onUnlocked,
  title = "Unlock your journal",
  description = "Your entries are encrypted. Unlock them on this device to read and write.",
  footer = null,
}: JournalUnlockProps): ReactElement {
  const id = useId();
  const isPasskeySupported = usePasskeySupport();
  const passphraseSlot =
    slots.find((slot) => slot.kind === "passphrase") ?? null;
  const recoverySlot = slots.find((slot) => slot.kind === "recovery") ?? null;
  const hasPasskeys = slots.some((slot) => slot.kind === "passkey");
  const canUsePasskey = hasPasskeys && isPasskeySupported === true;
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(
    !hasPasskeys && passphraseSlot === null,
  );
  const [passphrase, setPassphrase] = useState("");
  const [recoveryInput, setRecoveryInput] = useState("");
  const [pendingMethod, setPendingMethod] = useState<UnlockMethod | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function attempt(
    method: UnlockMethod,
    run: () => Promise<Result<Uint8Array<ArrayBuffer>, UnlockErrorInterface>>,
  ): Promise<void> {
    setPendingMethod(method);
    setError(null);
    const result = await run();

    if (!result.ok) {
      setPendingMethod(null);
      setError(result.error.userMessage);
      return;
    }

    await onUnlocked(result.value, method);
    setPendingMethod(null);
  }

  function handlePasskey(): void {
    void attempt("passkey", () => unlockWithPasskey({ slots, userId }));
  }

  function handlePassphrase(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (passphraseSlot === null || passphrase === "") {
      return;
    }

    void attempt("passphrase", () =>
      unlockWithPassphrase({ slot: passphraseSlot, userId, passphrase }),
    );
  }

  function handleRecovery(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (recoverySlot === null) {
      return;
    }

    void attempt("recovery", async () => {
      const recoveryKeyBytes = parseRecoveryKey(recoveryInput);

      if (!recoveryKeyBytes.ok) {
        return recoveryKeyBytes;
      }

      return unlockWithRecoveryKey({
        slot: recoverySlot,
        userId,
        recoveryKeyBytes: recoveryKeyBytes.value,
      });
    });
  }

  const isBusy = pendingMethod !== null;

  return (
    <section
      className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      data-testid="journal-unlock"
    >
      <div className="flex flex-col gap-3">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <LockKeyhole className="size-6" aria-hidden />
        </span>
        <h2 className="font-display text-2xl text-slate-900">{title}</h2>
        <p className="text-slate-600">{description}</p>
      </div>

      {canUsePasskey ? (
        <Button
          onClick={handlePasskey}
          isLoading={pendingMethod === "passkey"}
          disabled={isBusy}
          className="self-start"
          data-testid="journal-unlock-passkey"
        >
          <Fingerprint className="size-4" aria-hidden />
          Unlock with passkey
        </Button>
      ) : null}

      {hasPasskeys && isPasskeySupported === false ? (
        <p className="text-sm text-slate-500">
          This browser can&apos;t use your passkeys here. Use your passphrase or
          recovery key instead.
        </p>
      ) : null}

      {passphraseSlot === null ? null : (
        <form onSubmit={handlePassphrase} className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-passphrase`}>Passphrase</Label>
          <div className="flex gap-2">
            <Input
              id={`${id}-passphrase`}
              type="password"
              autoComplete="current-password"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              data-testid="journal-unlock-passphrase"
            />
            <Button
              type="submit"
              variant={canUsePasskey ? "outline" : "primary"}
              isLoading={pendingMethod === "passphrase"}
              disabled={isBusy || passphrase === ""}
              data-testid="journal-unlock-passphrase-submit"
            >
              Unlock
            </Button>
          </div>
        </form>
      )}

      {isRecoveryOpen ? (
        <form onSubmit={handleRecovery} className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-recovery`}>Recovery key</Label>
          <div className="flex gap-2">
            <Input
              id={`${id}-recovery`}
              autoComplete="off"
              spellCheck={false}
              placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
              value={recoveryInput}
              onChange={(event) => setRecoveryInput(event.target.value)}
              className="font-mono"
              data-testid="journal-unlock-recovery"
            />
            <Button
              type="submit"
              variant="outline"
              isLoading={pendingMethod === "recovery"}
              disabled={isBusy || recoveryInput === ""}
              data-testid="journal-unlock-recovery-submit"
            >
              Unlock
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsRecoveryOpen(true)}
          className="self-start"
          data-testid="journal-unlock-use-recovery"
        >
          <KeyRound className="size-4" aria-hidden />
          Use your recovery key
        </Button>
      )}

      {error === null ? null : (
        <p
          className="text-sm text-red-600"
          role="alert"
          data-testid="journal-unlock-error"
        >
          {error}
        </p>
      )}

      {footer}
    </section>
  );
}

export { JournalUnlock };
export type { UnlockMethod };
