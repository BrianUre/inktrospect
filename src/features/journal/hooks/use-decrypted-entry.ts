"use client";

import { useEffect, useState } from "react";

import { decryptJournalEntryBody } from "../crypto/entry-cipher";
import type {
  EncryptedJournalEntryBodyInterface,
  JournalEntryBodyInterface,
} from "../types/journal";
import { useUnlockedJournal } from "./use-unlocked-journal";

type DecryptedEntryState =
  | { status: "decrypting" }
  | { status: "ready"; body: JournalEntryBodyInterface }
  | { status: "failed"; message: string };

/** An entry's body, decrypted in the browser. */
function useDecryptedEntry(
  entry: EncryptedJournalEntryBodyInterface,
): DecryptedEntryState {
  const { userId, key } = useUnlockedJournal();
  const [state, setState] = useState<DecryptedEntryState>({
    status: "decrypting",
  });

  useEffect(() => {
    let isCurrent = true;

    async function decryptBody(): Promise<void> {
      const body = await decryptJournalEntryBody({
        key,
        userId,
        entryId: entry.id,
        ciphertext: entry.bodyCiphertext,
        iv: entry.bodyIv,
      });

      if (!isCurrent) {
        return;
      }

      setState(
        body.ok
          ? { status: "ready", body: body.value }
          : { status: "failed", message: body.error.userMessage },
      );
    }

    void decryptBody();

    return () => {
      isCurrent = false;
    };
  }, [entry, key, userId]);

  return state;
}

export { useDecryptedEntry };
