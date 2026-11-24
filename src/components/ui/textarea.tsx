import type { ComponentProps, ReactElement } from "react";

import { cn } from "@/utils/cn";

// `ComponentProps` includes `ref`, which React 19 passes as a plain prop.
type TextareaProps = ComponentProps<"textarea">;

function Textarea({
  className,
  rows = 3,
  ...props
}: TextareaProps): ReactElement {
  return (
    <textarea
      rows={rows}
      className={cn(
        "w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition duration-150 placeholder:text-slate-400 focus-visible:border-slate-400 focus-visible:ring-2 focus-visible:ring-slate-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 aria-invalid:ring-red-100",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
export type { TextareaProps };
