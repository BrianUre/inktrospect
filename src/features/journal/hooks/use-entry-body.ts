"use client";

import { useEffect, useState } from "react";

import { readEntryBody } from "../crypto/entry-codec";
import type {
  JournalEntryBodyInterface,
  StoredJournalEntryWithBodyInterface,
} from "../types/journal";
import { useJournalAccess } from "./use-journal-access";

type EntryBodyState =
  | { status: "reading" }
  | { status: "ready"; body: JournalEntryBodyInterface }
  | { status: "failed"; message: string };

/** An entry's body, read (and in a private journal, decrypted) in the browser. */
function useEntryBody(
  entry: StoredJournalEntryWithBodyInterface,
): EntryBodyState {
  const access = useJournalAccess();
  const [state, setState] = useState<EntryBodyState>({ status: "reading" });

  useEffect(() => {
    let isCurrent = true;

    async function readBody(): Promise<void> {
      const body = await readEntryBody({
        access,
        entryId: entry.id,
        part: entry.body,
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

    void readBody();

    return () => {
      isCurrent = false;
    };
  }, [entry, access]);

  return state;
}

export { useEntryBody };
