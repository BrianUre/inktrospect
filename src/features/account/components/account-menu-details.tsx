"use client";

import { ChevronRight, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import {
  MobileMenuClose,
  mobileMenuItemClassName,
} from "@/components/layout/mobile-menu";

import { useSignOut } from "../hooks/use-sign-out";
import type { AccountInterface } from "../types/account";
import { AccountAvatar } from "./account-avatar";

interface AccountMenuDetailsProps {
  account: AccountInterface;
}

/** The signed-in user's identity and account actions, as rows of the mobile menu. */
function AccountMenuDetails({
  account,
}: AccountMenuDetailsProps): ReactElement {
  const { isSigningOut, handleSignOut } = useSignOut();

  return (
    <>
      <div className="flex items-center gap-3 px-3 py-2">
        <AccountAvatar account={account} className="size-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-medium text-slate-900">
            {account.displayName ?? "Your account"}
          </p>
          {account.email === null ? null : (
            <p className="truncate text-sm text-slate-500">{account.email}</p>
          )}
        </div>
      </div>
      <MobileMenuClose asChild>
        <Link
          href="/profile"
          className={mobileMenuItemClassName}
          data-testid="mobile-menu-profile"
        >
          <UserRound className="size-5 text-slate-500" aria-hidden />
          <span className="flex-1">Profile</span>
          <ChevronRight className="size-5 text-slate-400" aria-hidden />
        </Link>
      </MobileMenuClose>
      {/* Stays open while pending, so the state is visible until the redirect. */}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        className={mobileMenuItemClassName}
        data-testid="mobile-menu-sign-out"
      >
        <LogOut className="size-5 text-slate-500" aria-hidden />
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>
    </>
  );
}

export { AccountMenuDetails };
