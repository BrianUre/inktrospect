"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { JournalEntrySource } from "../types/journal";
import { parseNewEntryFragment } from "../utils/new-entry-fragment";

type NewEntrySourceState =
  | { isResolved: false }
  | { isResolved: true; source: JournalEntrySource | null };

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);

  return () => window.removeEventListener("hashchange", onChange);
}

function getFragment(): string {
  return window.location.hash;
}

/** The server never sees the fragment; `null` keeps the editor waiting until the browser takes over. */
function getServerFragment(): string | null {
  return null;
}

/**
 * What the new entry answers, read from the address's fragment. After a
 * client-side navigation the router writes the new address just after the
 * first render; useSyncExternalStore re-reads it then and renders again.
 */
function useNewEntrySource(): NewEntrySourceState {
  const fragment = useSyncExternalStore(
    subscribe,
    getFragment,
    getServerFragment,
  );

  return useMemo(
    () =>
      fragment === null
        ? { isResolved: false }
        : { isResolved: true, source: parseNewEntryFragment(fragment) },
    [fragment],
  );
}

export { useNewEntrySource };
