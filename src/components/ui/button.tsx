import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactElement } from "react";

import { cn } from "@/utils/cn";

const buttonVariants = cva(
  // The corner radius is set per variant: cva doesn't merge classes, so a base
  // radius and a variant radius would both apply and the CSS order would pick one.
  "inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "rounded-xl bg-purple-600 text-white shadow-sm hover:bg-purple-700 active:bg-purple-800",
        outline:
          "rounded-full border border-slate-200 bg-white/80 text-slate-700 shadow-sm backdrop-blur hover:bg-white",
        ghost:
          "rounded-full text-slate-600 hover:bg-slate-900/5 hover:text-slate-900",
        destructive:
          "rounded-full bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-300",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        "icon-sm": "size-8",
        icon: "size-12",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

function Button({
  className,
  variant,
  size,
  isLoading = false,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={isLoading || disabled}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
