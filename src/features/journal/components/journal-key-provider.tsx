"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

import { importAesKey } from "../crypto/aes-gcm";

interface UnlockedJournalInterface {
  userId: string;
  /**
   * The journal this key opens, named by its recovery slot's id: stable when
   * the recovery key is replaced, new when the journal is reset. A key from a
   * journal that was reset elsewhere never matches the new one.
   */
  vaultId: string;
  key: CryptoKey;
}

interface UnlockOptions {
  userId: string;
  vaultId: string;
  keyBytes: Uint8Array<ArrayBuffer>;
}

interface JournalKeyContextInterface {
  unlocked: UnlockedJournalInterface | null;
  unlock: (options: UnlockOptions) => Promise<void>;
  lock: () => void;
}

const JournalKeyContext = createContext<JournalKeyContextInterface | null>(
  null,
);

interface JournalKeyProviderProps {
  children: ReactNode;
}

/**
 * Holds the unlocked journal key for this tab, in memory only. It sits in the
 * root layout so moving between pages (a prompt, then the editor) doesn't ask
 * to unlock again; a reload, or closing the tab, forgets it. The key is
 * imported as non-extractable: page code can use it but never read it out.
 */
function JournalKeyProvider({
  children,
}: JournalKeyProviderProps): ReactElement {
  const [unlocked, setUnlocked] = useState<UnlockedJournalInterface | null>(
    null,
  );

  const unlock = useCallback(
    async ({ userId, vaultId, keyBytes }: UnlockOptions) => {
      const key = await importAesKey(keyBytes);
      // The raw bytes have done their job; don't leave them in memory.
      keyBytes.fill(0);
      setUnlocked({ userId, vaultId, key });
    },
    [],
  );

  const lock = useCallback(() => setUnlocked(null), []);

  const value = useMemo(
    () => ({ unlocked, unlock, lock }),
    [unlocked, unlock, lock],
  );

  return <JournalKeyContext value={value}>{children}</JournalKeyContext>;
}

export { JournalKeyContext, JournalKeyProvider };
export type { JournalKeyContextInterface };
