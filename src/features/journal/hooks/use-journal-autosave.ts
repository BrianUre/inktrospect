"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { createJournalEntry } from "../actions/create-journal-entry";
import { updateJournalEntry } from "../actions/update-journal-entry";
import { encryptJournalEntry } from "../crypto/entry-cipher";
import type { JournalDocument, JournalEntrySource } from "../types/journal";
import { extractDocumentText } from "../utils/journal-document-text";
import { BODY_CIPHERTEXT_MAX_LENGTH } from "../utils/journal-input";
import { useUnlockedJournal } from "./use-unlocked-journal";

/** How long typing has to pause before an entry is encrypted and saved. */
const AUTOSAVE_DELAY_MS = 1200;

type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

interface UseJournalAutosaveOptions {
  entryId: string;
  source: JournalEntrySource | null;
  /** False for a new entry: the first save creates it. */
  isPersisted: boolean;
  /** Called once, after a new entry's first save. */
  onCreated?: () => void;
}

interface UseJournalAutosaveInterface {
  status: SaveStatus;
  /** Whether the entry exists on the server yet. */
  isCreated: boolean;
  scheduleSave: (document: JournalDocument) => void;
  /** Tries a failed save again. */
  retry: () => void;
}

/**
 * Encrypts and saves the entry a moment after typing stops. Saves never
 * overlap: changes made while one is in flight are saved right after it.
 * A new entry isn't created until it has some text.
 */
function useJournalAutosave({
  entryId,
  source,
  isPersisted,
  onCreated,
}: UseJournalAutosaveOptions): UseJournalAutosaveInterface {
  const { userId, key } = useUnlockedJournal();
  const [status, setStatus] = useState<SaveStatus>(
    isPersisted ? "saved" : "idle",
  );
  const [isCreated, setIsCreated] = useState(isPersisted);
  const isCreatedRef = useRef(isPersisted);
  const pendingDocumentRef = useRef<JournalDocument | null>(null);
  const isSavingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCreatedRef = useRef(onCreated);

  useEffect(() => {
    onCreatedRef.current = onCreated;
  }, [onCreated]);

  /** Saves one version of the document. Returns false when saving should stop for now. */
  const saveDocument = useCallback(
    async (document: JournalDocument): Promise<boolean> => {
      // Nothing to create yet: an untouched new entry shouldn't appear in the journal.
      if (!isCreatedRef.current && extractDocumentText(document) === "") {
        setStatus("idle");
        return false;
      }

      setStatus("saving");
      const ciphertext = await encryptJournalEntry({
        key,
        userId,
        entryId,
        source,
        document,
      });

      if (ciphertext.bodyCiphertext.length > BODY_CIPHERTEXT_MAX_LENGTH) {
        pendingDocumentRef.current ??= document;
        setStatus("error");
        toast.error(
          "This entry is too long to save. Try splitting it into two.",
        );
        return false;
      }

      const input = { id: entryId, ...ciphertext };
      let result: Awaited<ReturnType<typeof updateJournalEntry>>;

      try {
        result = isCreatedRef.current
          ? await updateJournalEntry(input)
          : await createJournalEntry(input);
      } catch {
        // The request itself failed (offline, a deploy in between): nothing reached the database.
        result = {
          ok: false,
          error: {
            code: "NETWORK",
            message:
              "We couldn't reach the server. Your entry will save when you're back online.",
          },
        };
      }

      if (!result.ok) {
        // Keep the unsaved document so the next change, or a retry, saves it.
        pendingDocumentRef.current ??= document;
        setStatus("error");
        toast.error(result.error.message);
        return false;
      }

      if (!isCreatedRef.current) {
        isCreatedRef.current = true;
        setIsCreated(true);
        onCreatedRef.current?.();
      }

      return true;
    },
    [entryId, key, source, userId],
  );

  const save = useCallback(async (): Promise<void> => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    let shouldContinue = true;

    try {
      // Changes typed while a save is in flight are saved right after it.
      while (shouldContinue && pendingDocumentRef.current !== null) {
        const document = pendingDocumentRef.current;
        pendingDocumentRef.current = null;
        shouldContinue = await saveDocument(document);
      }
    } finally {
      // Whatever happened, the next change must be able to save again.
      isSavingRef.current = false;
    }

    if (shouldContinue && isCreatedRef.current) {
      setStatus("saved");
    }
  }, [saveDocument]);

  const scheduleSave = useCallback(
    (document: JournalDocument): void => {
      pendingDocumentRef.current = document;
      setStatus("unsaved");

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        void save();
      }, AUTOSAVE_DELAY_MS);
    },
    [save],
  );

  // Leaving the page (another route, or the back button) saves what's left.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      void save();
    };
  }, [save]);

  // Closing the tab can't wait for a save, so the browser asks first.
  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      if (pendingDocumentRef.current !== null || isSavingRef.current) {
        event.preventDefault();
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const retry = useCallback((): void => {
    void save();
  }, [save]);

  return { status, isCreated, scheduleSave, retry };
}

export { useJournalAutosave };
export type { SaveStatus };
