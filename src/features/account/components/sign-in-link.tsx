"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";

import { useSignInHref } from "../hooks/use-sign-in-href";

/** Links to the sign-in page, carrying the current URL so sign-in returns here. */
function SignInLink(): ReactElement {
  const href = useSignInHref();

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
