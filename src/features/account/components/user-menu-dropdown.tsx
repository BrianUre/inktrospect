"use client";

import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useTransition, type ReactElement } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { signOut } from "../actions/sign-out";
import type { AccountInterface } from "../types/account";
import { AccountAvatar } from "./account-avatar";

interface UserMenuDropdownProps {
  account: AccountInterface;
}

const ITEM_CLASS_NAME =
  "cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-slate-700 [&_svg]:text-slate-500";

function UserMenuDropdown({ account }: UserMenuDropdownProps): ReactElement {
  const [isSigningOut, startSignOut] = useTransition();

  function handleSignOut(): void {
    startSignOut(async () => {
      await signOut();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="cursor-pointer rounded-full transition duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95"
        data-testid="user-menu-trigger"
      >
        <AccountAvatar account={account} className="size-9" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-60 rounded-2xl border border-slate-200 p-1.5 shadow-xl ring-0"
        data-testid="user-menu"
      >
        <DropdownMenuLabel className="px-2.5 py-2 font-normal">
          <p className="truncate text-sm font-medium text-slate-900">
            {account.displayName ?? "Your account"}
          </p>
          {account.email === null ? null : (
            <p
              className="truncate text-xs text-slate-500"
              title={account.email}
            >
              {account.email}
            </p>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="mx-1 my-1 bg-slate-100" />
        <DropdownMenuItem asChild className={ITEM_CLASS_NAME}>
          <Link href="/profile" data-testid="user-menu-profile">
            <UserRound aria-hidden />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className={ITEM_CLASS_NAME}
          disabled={isSigningOut}
          // Keep the menu open so the pending state stays visible until the redirect.
          onSelect={(event) => {
            event.preventDefault();
            handleSignOut();
          }}
          data-testid="user-menu-sign-out"
        >
          <LogOut aria-hidden />
          {isSigningOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { UserMenuDropdown };
