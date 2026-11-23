"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { MobileMenuClose } from "@/components/layout/mobile-menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils/cn";

import { useSignInHref } from "../hooks/use-sign-in-href";

/** What a visitor sees in the mobile menu's account section: why to sign in, and the way in. */
function AccountMenuSignIn(): ReactElement {
  const href = useSignInHref();

  return (
    <div className="flex flex-col gap-4 px-3 pt-1">
      <p className="text-sm text-slate-500">
        Sign in to keep a private backlog of ideas to journal about.
      </p>
      <MobileMenuClose asChild>
        <Link
          href={href}
          className={cn(
            buttonVariants({ variant: "primary", size: "md" }),
            "h-12 w-full text-base",
          )}
          data-testid="mobile-menu-sign-in"
        >
          <LogIn className="size-5" aria-hidden />
          Sign in
        </Link>
      </MobileMenuClose>
    </div>
  );
}

export { AccountMenuSignIn };
