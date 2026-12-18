import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { SignInPanelSkeleton } from "@/features/account/components/sign-in-panel-skeleton";
import { SignUpPanel } from "@/features/account/components/sign-up-panel";

export const metadata: Metadata = {
  title: "Create your account — Inktrospect",
};

export default function SignUpPage({
  searchParams,
}: PageProps<"/sign-up">): ReactElement {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <div className="flex w-full max-w-sm flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl text-slate-900">
              Create your account
            </h1>
            <p className="text-slate-500">
              Use Google, or your email and a password.
            </p>
          </div>
          <Suspense fallback={<SignInPanelSkeleton />}>
            <SignUpPanel searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}
