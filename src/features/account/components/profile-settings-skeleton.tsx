import type { ReactElement } from "react";

function ProfileSettingsSkeleton(): ReactElement {
  return (
    <div className="flex flex-col gap-8" aria-busy="true">
      <div className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="size-16 animate-pulse rounded-full bg-slate-100" />
          <div className="flex flex-col gap-2">
            <div className="h-5 w-32 animate-pulse rounded-md bg-slate-100" />
            <div className="h-4 w-40 animate-pulse rounded-md bg-slate-100" />
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="h-5 w-12 animate-pulse rounded-md bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-5 w-12 animate-pulse rounded-md bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-4 w-56 animate-pulse rounded-md bg-slate-100" />
          </div>
          <div className="h-10 w-32 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="h-10 w-28 animate-pulse rounded-full bg-slate-100" />
    </div>
  );
}

export { ProfileSettingsSkeleton };
