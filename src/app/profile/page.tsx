import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { ProfileSettings } from "@/features/account/components/profile-settings";
import { ProfileSettingsSkeleton } from "@/features/account/components/profile-settings-skeleton";
import {
  AccountMenuSection,
  AccountMenuSectionSkeleton,
} from "@/features/account/components/account-menu-section";
import { UserMenu } from "@/features/account/components/user-menu";
import { UserMenuSkeleton } from "@/features/account/components/user-menu-skeleton";

export const metadata: Metadata = {
  title: "Profile — Inktrospect",
};

export default function ProfilePage(): ReactElement {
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
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl text-slate-900">Profile</h1>
          <p className="text-slate-500">Manage your personal details.</p>
        </div>
        <Suspense fallback={<ProfileSettingsSkeleton />}>
          <ProfileSettings />
        </Suspense>
      </main>
    </>
  );
}
