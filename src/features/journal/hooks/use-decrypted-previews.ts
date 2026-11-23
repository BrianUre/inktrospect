"use client";

import { useEffect, useState } from "react";

import { decryptJournalEntryPreview } from "../crypto/entry-cipher";
import type {
  EncryptedJournalEntryInterface,
  JournalEntryListItemInterface,
} from "../types/journal";
import { useUnlockedJournal } from "./use-unlocked-journal";

/** The entries' previews, decrypted in the browser. `null` until the first pass is done. */
function useDecryptedPreviews(
  entries: EncryptedJournalEntryInterface[],
): JournalEntryListItemInterface[] | null {
  const { userId, key } = useUnlockedJournal();
  const [items, setItems] = useState<JournalEntryListItemInterface[] | null>(
    null,
  );

  useEffect(() => {
    let isCurrent = true;

    async function decryptAll(): Promise<void> {
      const decrypted = await Promise.all(
        entries.map(async (entry) => {
          const preview = await decryptJournalEntryPreview({
            key,
            userId,
            entryId: entry.id,
            ciphertext: entry.previewCiphertext,
            iv: entry.previewIv,
          });

          return {
            id: entry.id,
            createdAt: entry.createdAt,
            updatedAt: entry.updatedAt,
            // An entry that won't decrypt still shows, so it can be opened or deleted.
            preview: preview.ok ? preview.value : null,
          };
        }),
      );

      if (isCurrent) {
        setItems(decrypted);
      }
    }

    void decryptAll();

    return () => {
      isCurrent = false;
    };
  }, [entries, key, userId]);

  return items;
}

export { useDecryptedPreviews };
