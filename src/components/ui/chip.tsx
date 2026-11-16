import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactElement } from "react";

import { cn } from "@/utils/cn";

const chipVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center rounded-full border px-3 py-1 text-sm transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
  {
    variants: {
      isSelected: {
        true: "border-slate-900 bg-slate-900 text-white",
        false:
          "border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-slate-900",
      },
    },
    defaultVariants: {
      isSelected: false,
    },
  },
);

interface ChipProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {}

function Chip({
  className,
  isSelected,
  type = "button",
  ...props
}: ChipProps): ReactElement {
  return (
    <button
      type={type}
      aria-pressed={isSelected ?? false}
      className={cn(chipVariants({ isSelected }), className)}
      {...props}
    />
  );
}

export { Chip, chipVariants };
export type { ChipProps };
