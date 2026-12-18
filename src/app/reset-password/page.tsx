import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { ResetPasswordPanel } from "@/features/account/components/reset-password-panel";
import { SignInPanelSkeleton } from "@/features/account/components/sign-in-panel-skeleton";

export const metadata: Metadata = {
  title: "Choose a new password — Inktrospect",
};

export default function ResetPasswordPage(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <div className="flex w-full max-w-sm flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl text-slate-900">
              Choose a new password
            </h1>
            <p className="text-slate-500">
              You&apos;ll use it the next time you sign in with your email.
            </p>
          </div>
          <Suspense fallback={<SignInPanelSkeleton />}>
            <ResetPasswordPanel />
          </Suspense>
        </div>
      </main>
    </>
  );
}
