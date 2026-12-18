import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { ForgotPasswordForm } from "@/features/account/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot your password — Inktrospect",
};

export default function ForgotPasswordPage(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <div className="flex w-full max-w-sm flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl text-slate-900">
              Forgot your password?
            </h1>
            <p className="text-slate-500">
              Enter your email and we&apos;ll send you a link to choose a new
              one.
            </p>
          </div>
          <div className="flex w-full flex-col gap-4">
            <ForgotPasswordForm />
            <p className="text-sm text-slate-500">
              <Link
                href="/sign-in"
                className="font-medium text-slate-900 underline-offset-4 hover:underline"
                data-testid="forgot-password-sign-in"
              >
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
