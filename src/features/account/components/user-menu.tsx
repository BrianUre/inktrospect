import type { ReactElement } from "react";

import { getCurrentAccount } from "../api/get-current-account";
import { SignInLink } from "./sign-in-link";
import { UserMenuDropdown } from "./user-menu-dropdown";

/** The header's account control. Reads the session, so render it inside a `<Suspense>`. */
async function UserMenu(): Promise<ReactElement> {
  const account = await getCurrentAccount();

  // The header shouldn't take the page down; a visitor can still sign in.
  if (!account.ok || account.value === null) {
    return <SignInLink />;
  }

  return <UserMenuDropdown account={account.value} />;
}

export { UserMenu };
