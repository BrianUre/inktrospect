import type { ReactElement } from "react";

export default function PromptsLoading(): ReactElement {
  return (
    <div className="flex flex-1 flex-col" aria-busy="true">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <div className="h-7 w-32 animate-pulse rounded-md bg-slate-100" />
        <div className="flex items-center gap-3">
          <div className="h-8 w-28 animate-pulse rounded-full bg-slate-100" />
          <div className="size-9 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pb-8">
        <div className="m-2 aspect-[7/5] w-24 animate-pulse rounded-3xl bg-slate-100 md:w-32" />
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-3 py-8">
          <div className="h-8 w-full max-w-xl animate-pulse rounded-md bg-slate-100 md:h-10" />
          <div className="h-8 w-2/3 max-w-md animate-pulse rounded-md bg-slate-100 md:h-10" />
        </div>
        <div className="flex gap-6">
          <div className="size-12 animate-pulse rounded-full bg-slate-100" />
          <div className="size-12 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
