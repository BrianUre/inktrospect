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
  key: CryptoKey;
}

interface JournalKeyContextInterface {
  unlocked: UnlockedJournalInterface | null;
  unlock: (options: {
    userId: string;
    keyBytes: Uint8Array<ArrayBuffer>;
  }) => Promise<void>;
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
    async ({
      userId,
      keyBytes,
    }: {
      userId: string;
      keyBytes: Uint8Array<ArrayBuffer>;
    }) => {
      const key = await importAesKey(keyBytes);
      // The raw bytes have done their job; don't leave them in memory.
      keyBytes.fill(0);
      setUnlocked({ userId, key });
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
