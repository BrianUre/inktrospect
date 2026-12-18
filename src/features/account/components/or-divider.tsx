import type { ReactElement } from "react";

/** The "or" line between the Google button and the email form. */
function OrDivider(): ReactElement {
  return (
    <div className="flex items-center gap-3 text-xs text-slate-400 uppercase">
      <span className="h-px flex-1 bg-slate-200" aria-hidden />
      or
      <span className="h-px flex-1 bg-slate-200" aria-hidden />
    </div>
  );
}

export { OrDivider };
