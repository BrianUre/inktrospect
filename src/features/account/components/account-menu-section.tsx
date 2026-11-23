import type { ReactElement } from "react";

import { MobileMenuSection } from "@/components/layout/mobile-menu";

import { getCurrentAccount } from "../api/get-current-account";
import { AccountMenuDetails } from "./account-menu-details";
import { AccountMenuSignIn } from "./account-menu-sign-in";

/** Pinned to the bottom of the mobile menu, within thumb reach. */
const ACCOUNT_MENU_SECTION_CLASS_NAME =
  "mt-auto border-t border-slate-100 pt-6";

/** The mobile menu's account section. Reads the session, so render it inside a `<Suspense>`. */
async function AccountMenuSection(): Promise<ReactElement> {
  const account = await getCurrentAccount();
  // The menu shouldn't take the page down; a visitor can still sign in.
  const signedInAccount = account.ok ? account.value : null;

  return (
    <MobileMenuSection
      title="Account"
      className={ACCOUNT_MENU_SECTION_CLASS_NAME}
      data-testid="mobile-menu-account"
    >
      {signedInAccount === null ? (
        <AccountMenuSignIn />
      ) : (
        <AccountMenuDetails account={signedInAccount} />
      )}
    </MobileMenuSection>
  );
}

function AccountMenuSectionSkeleton(): ReactElement {
  return (
    <MobileMenuSection
      title="Account"
      className={ACCOUNT_MENU_SECTION_CLASS_NAME}
      aria-busy
    >
      <div className="flex items-center gap-3 px-3 py-2" aria-hidden>
        <div className="size-11 animate-pulse rounded-full bg-slate-100" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    </MobileMenuSection>
  );
}

export { AccountMenuSection, AccountMenuSectionSkeleton };
