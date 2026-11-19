"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";

/** Links to the sign-in page, carrying the current URL so sign-in returns here. */
function SignInLink(): ReactElement {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const currentPath = query === "" ? pathname : `${pathname}?${query}`;
  const href = `/sign-in?${new URLSearchParams({ next: currentPath }).toString()}`;

  return (
    <Link
      href={href}
      className={buttonVariants({ variant: "primary", size: "sm" })}
      data-testid="user-menu-sign-in"
    >
      <LogIn className="size-4" aria-hidden />
      Sign in
    </Link>
  );
}

export { SignInLink };
