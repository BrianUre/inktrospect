import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import {
  AccountMenuSection,
  AccountMenuSectionSkeleton,
} from "@/features/account/components/account-menu-section";
import { UserMenu } from "@/features/account/components/user-menu";
import { UserMenuSkeleton } from "@/features/account/components/user-menu-skeleton";
import { InspoBoard } from "@/features/inspo/components/inspo-board";
import { InspoBoardSkeleton } from "@/features/inspo/components/inspo-board-skeleton";

export const metadata: Metadata = {
  title: "Inspo — Inktrospect",
};

export default function InspoPage(): ReactElement {
  return (
    <>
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
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl text-slate-900">Inspo</h1>
          <p className="text-slate-500">
            Catch ideas during the week. Journal about them when it&apos;s time.
          </p>
        </div>
        <Suspense fallback={<InspoBoardSkeleton />}>
          <InspoBoard />
        </Suspense>
      </main>
    </>
  );
}
