import Image from "next/image";
import type { ReactElement } from "react";

interface InspoEmptyStateProps {
  hasDoneIdeas: boolean;
}

function InspoEmptyState({ hasDoneIdeas }: InspoEmptyStateProps): ReactElement {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-200 px-6 py-10 text-center"
      data-testid="inspo-empty"
    >
      <Image
        src="/inkies/default.svg"
        alt=""
        width={64}
        height={64}
        // A small vector illustration; the image optimizer would only rasterize it.
        unoptimized
        className="size-16 opacity-80"
      />
      <p className="font-display text-xl text-slate-800">
        {hasDoneIdeas ? "All caught up" : "Nothing here yet"}
      </p>
      <p className="max-w-sm text-sm text-slate-500">
        {hasDoneIdeas
          ? "You've journaled about every idea. Add the next one when it comes to you."
          : "When something sparks a thought this week, jot it down above. It'll be waiting when it's time to journal."}
      </p>
    </div>
  );
}

export { InspoEmptyState };
