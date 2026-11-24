"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";

import { convertJournalEntry } from "../actions/convert-journal-entry";
import { getJournalEntry } from "../api/get-journal-entry";
import { encryptJournalEntry } from "../crypto/entry-cipher";
import type { PrivateJournalAccessInterface } from "../types/journal";
import { isJournalEntryWriteTooLarge } from "../utils/journal-input";

type EncryptionStatus = "encrypting" | "failed";

interface EncryptionProgressInterface {
  status: EncryptionStatus;
  done: number;
  total: number;
}

/**
 * Encrypts one plain entry and saves it over the plain copy. Returns whether
 * it's done with: encrypted now, or already (edited meanwhile, or deleted).
 */
async function encryptStoredEntry(
  access: PrivateJournalAccessInterface,
  entryId: string,
): Promise<boolean> {
  // Read with the browser's own session; RLS limits it to the user's entries.
  const stored = await getJournalEntry(createClient(), entryId);

  if (!stored.ok) {
    return false;
  }

  if (stored.value === null || stored.value.body.form === "encrypted") {
    return true;
  }

  const body = stored.value.body.value;

  // Stored text that doesn't match the payload schema: leave it for a later try rather than lose it.
  if (body === null) {
    return false;
  }

  const ciphertext = await encryptJournalEntry({
    key: access.key,
    userId: access.userId,
    entryId,
    source: body.source,
    document: body.document,
  });
  const write = {
    form: "encrypted" as const,
    id: entryId,
    vaultId: access.vaultId,
    ...ciphertext,
  };

  if (isJournalEntryWriteTooLarge(write)) {
    return false;
  }

  try {
    const result = await convertJournalEntry(write);
    return result.ok;
  } catch {
    return false;
  }
}

/**
 * Once a journal is made private, encrypts the entries it still stores plain,
 * one at a time. Each entry is replaced in a single write, so stopping halfway
 * (leaving the page, going offline) loses nothing; the rest are encrypted the
 * next time the journal is open. Refreshes the page when it's done.
 */
function useEncryptPlainEntries(
  access: PrivateJournalAccessInterface,
  plainEntryIds: string[],
): EncryptionProgressInterface {
  const router = useRouter();
  const total = plainEntryIds.length;
  const [progress, setProgress] = useState<{
    status: EncryptionStatus;
    done: number;
  }>({ status: "encrypting", done: 0 });
  // A stable dependency: the server hands a new array on every render.
  const idsKey = plainEntryIds.join(",");

  useEffect(() => {
    const entryIds = idsKey === "" ? [] : idsKey.split(",");
    let isCancelled = false;

    async function encryptAll(): Promise<void> {
      let done = 0;

      for (const entryId of entryIds) {
        if (isCancelled) {
          return;
        }

        const isDone = await encryptStoredEntry(access, entryId);

        if (isCancelled) {
          return;
        }

        // The banner says what's left; the rest are tried again next time.
        if (!isDone) {
          setProgress({ status: "failed", done });
          return;
        }

        done += 1;
        setProgress({ status: "encrypting", done });
      }

      toast.success("All your entries are encrypted");
      router.refresh();
    }

    void encryptAll();

    return () => {
      isCancelled = true;
    };
  }, [access, idsKey, router]);

  return { ...progress, total };
}

export { useEncryptPlainEntries };
