import type { ReactElement } from "react";

const ROW_KEYS = ["first", "second", "third"];

/** Matches the signed-in layout: the capture form, then the idea rows. */
function InspoBoardSkeleton(): ReactElement {
  return (
    <div className="flex flex-col gap-8" aria-busy="true">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2">
          <div className="h-5 w-10 animate-pulse rounded-md bg-slate-100" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-8 w-44 animate-pulse rounded-full bg-slate-100" />
          <div className="h-10 w-28 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {ROW_KEYS.map((key) => (
          <div
            key={key}
            className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="size-5 animate-pulse rounded-full bg-slate-100" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-5 w-2/3 animate-pulse rounded-md bg-slate-100" />
              <div className="h-4 w-1/3 animate-pulse rounded-md bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { InspoBoardSkeleton };
