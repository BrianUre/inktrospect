"use client";

import { useEffect, useState } from "react";

import { readEntryPreview } from "../crypto/entry-codec";
import type {
  JournalEntryListItemInterface,
  StoredJournalEntryInterface,
} from "../types/journal";
import { useJournalAccess } from "./use-journal-access";

/** The entries' previews, read (and in a private journal, decrypted) in the browser. `null` until the first pass is done. */
function useEntryPreviews(
  entries: StoredJournalEntryInterface[],
): JournalEntryListItemInterface[] | null {
  const access = useJournalAccess();
  const [items, setItems] = useState<JournalEntryListItemInterface[] | null>(
    null,
  );

  useEffect(() => {
    let isCurrent = true;

    async function readAll(): Promise<void> {
      const read = await Promise.all(
        entries.map(async (entry) => {
          const preview = await readEntryPreview({
            access,
            entryId: entry.id,
            part: entry.preview,
          });

          return {
            id: entry.id,
            createdAt: entry.createdAt,
            updatedAt: entry.updatedAt,
            // An entry that can't be read still shows, so it can be opened or deleted.
            preview: preview.ok ? preview.value : null,
          };
        }),
      );

      if (isCurrent) {
        setItems(read);
      }
    }

    void readAll();

    return () => {
      isCurrent = false;
    };
  }, [entries, access]);

  return items;
}

export { useEntryPreviews };
