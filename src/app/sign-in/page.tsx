import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { SignInPanel } from "@/features/account/components/sign-in-panel";
import { SignInPanelSkeleton } from "@/features/account/components/sign-in-panel-skeleton";

export const metadata: Metadata = {
  title: "Sign in — Inktrospect",
};

export default function SignInPage({
  searchParams,
}: PageProps<"/sign-in">): ReactElement {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <div className="flex w-full max-w-sm flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl text-slate-900">
              Welcome to Inktrospect
            </h1>
            <p className="text-slate-500">
              Sign in with Google, or with your email and password.
            </p>
          </div>
          <Suspense fallback={<SignInPanelSkeleton />}>
            <SignInPanel searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}
