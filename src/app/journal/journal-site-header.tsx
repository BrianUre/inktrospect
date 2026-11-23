import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import {
  AccountMenuSection,
  AccountMenuSectionSkeleton,
} from "@/features/account/components/account-menu-section";
import { UserMenu } from "@/features/account/components/user-menu";
import { UserMenuSkeleton } from "@/features/account/components/user-menu-skeleton";

/** The header every journal page shows: the account controls, inline and in the mobile menu. */
function JournalSiteHeader(): ReactElement {
  return (
    <SiteHeader
      menu={
        <Suspense fallback={<AccountMenuSectionSkeleton />}>
          <AccountMenuSection />
        </Suspense>
      }
    >
      <Suspense fallback={<UserMenuSkeleton />}>
        <UserMenu />
      </Suspense>
    </SiteHeader>
  );
}

export { JournalSiteHeader };
