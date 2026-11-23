import type { ReactElement } from "react";

/** Matches the lock screen, which is what most visits see first. */
function JournalSkeleton(): ReactElement {
  return (
    <div
      className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      aria-busy
      aria-label="Loading your journal"
    >
      <div className="size-11 animate-pulse rounded-full bg-slate-100" />
      <div className="h-7 w-56 animate-pulse rounded bg-slate-100" />
      <div className="flex flex-col gap-2">
        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
      </div>
      <div className="h-10 w-48 animate-pulse rounded-full bg-slate-100" />
    </div>
  );
}

export { JournalSkeleton };
