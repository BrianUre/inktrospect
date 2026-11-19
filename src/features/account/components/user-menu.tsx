import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getAccount } from "../api/get-account";
import { SignInLink } from "./sign-in-link";
import { UserMenuDropdown } from "./user-menu-dropdown";

/** The header's account control. Reads the session, so render it inside a `<Suspense>`. */
async function UserMenu(): Promise<ReactElement> {
  const supabase = await createClient();
  const account = await getAccount(supabase);

  // The header shouldn't take the page down; a visitor can still sign in.
  if (!account.ok || account.value === null) {
    return <SignInLink />;
  }

  return <UserMenuDropdown account={account.value} />;
}

export { UserMenu };
