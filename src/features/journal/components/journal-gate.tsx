"use client";

import { useMemo, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { useJournalKey } from "../hooks/use-journal-key";
import type {
  JournalAccessInterface,
  JournalKeySlotInterface,
} from "../types/journal";
import { JournalAccessContext } from "./journal-access-context";
import { JournalResetDialog } from "./journal-reset-dialog";
import { JournalUnlock, type UnlockMethod } from "./journal-unlock";

interface JournalGateProps {
  userId: string;
  slots: JournalKeySlotInterface[];
  children: ReactNode;
}

/**
 * Renders its children once the journal can be read: straight away for a
 * standard journal, after unlocking in this tab for a private one.
 */
function JournalGate({
  userId,
  slots,
  children,
}: JournalGateProps): ReactElement {
  // A journal is private exactly when it has a recovery key: every private journal is created with one.
  const vaultId = slots.find((slot) => slot.kind === "recovery")?.id ?? null;
  const { key, unlock } = useJournalKey({ userId, vaultId });
  const access = useMemo((): JournalAccessInterface | null => {
    if (vaultId === null) {
      return { mode: "standard", userId };
    }

    return key === null ? null : { mode: "private", userId, vaultId, key };
  }, [userId, vaultId, key]);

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

  if (access === null) {
    return (
      <JournalUnlock
        userId={userId}
        slots={slots}
        onUnlocked={handleUnlocked}
        footer={<JournalResetDialog />}
      />
    );
  }

  return <JournalAccessContext value={access}>{children}</JournalAccessContext>;
}

export { JournalGate };
