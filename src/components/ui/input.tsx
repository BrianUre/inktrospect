import type { ComponentProps, ReactElement } from "react";

import { cn } from "@/utils/cn";

// `ComponentProps` includes `ref`, which React 19 passes as a plain prop.
type InputProps = ComponentProps<"input">;

function Input({
  className,
  type = "text",
  ...props
}: InputProps): ReactElement {
  return (
    <input
      type={type}
      className={cn(
        "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm transition duration-150 placeholder:text-slate-400 read-only:bg-slate-50 read-only:text-slate-500 focus-visible:border-slate-400 focus-visible:ring-2 focus-visible:ring-slate-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 aria-invalid:ring-red-100",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
