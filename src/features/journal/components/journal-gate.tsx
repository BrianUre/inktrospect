"use client";

import { useMemo, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { useJournalKey } from "../hooks/use-journal-key";
import type { JournalKeySlotInterface } from "../types/journal";
import { JournalResetDialog } from "./journal-reset-dialog";
import { JournalSetup } from "./journal-setup";
import { JournalUnlock, type UnlockMethod } from "./journal-unlock";
import { UnlockedJournalContext } from "./unlocked-journal-context";

interface JournalGateProps {
  userId: string;
  email: string | null;
  slots: JournalKeySlotInterface[];
  children: ReactNode;
}

/** Renders its children only once the journal is set up and unlocked in this tab. */
function JournalGate({
  userId,
  email,
  slots,
  children,
}: JournalGateProps): ReactElement {
  const vaultId = slots.find((slot) => slot.kind === "recovery")?.id ?? null;
  const { key, unlock } = useJournalKey({ userId, vaultId });
  const unlocked = useMemo(
    () => (key === null || vaultId === null ? null : { userId, vaultId, key }),
    [userId, vaultId, key],
  );

  async function handleUnlocked(
    keyBytes: Uint8Array<ArrayBuffer>,
    method: UnlockMethod,
  ): Promise<void> {
    if (vaultId === null) {
      return;
    }

    await unlock({ userId, vaultId, keyBytes });

    if (method === "recovery") {
      toast("Unlocked with your recovery key", {
        description:
          "If you lost your passkey or passphrase, add a new one under Unlock methods.",
      });
    }
  }

  // No recovery slot means no journal yet: every journal is created with one.
  if (vaultId === null) {
    return <JournalSetup userId={userId} email={email} />;
  }

  if (unlocked === null) {
    return (
      <JournalUnlock
        userId={userId}
        slots={slots}
        onUnlocked={handleUnlocked}
        footer={<JournalResetDialog />}
      />
    );
  }

  return (
    <UnlockedJournalContext value={unlocked}>{children}</UnlockedJournalContext>
  );
}

export { JournalGate };
