import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { SubmitButton } from "@/components/ui/submit-button";

import { signOut } from "../actions/sign-out";
import { getCurrentAccount } from "../api/get-current-account";
import { AccountAvatar } from "./account-avatar";
import { PasswordSettings } from "./password-settings";
import { ProfileForm } from "./profile-form";

const SIGN_IN_PATH = "/sign-in?next=%2Fprofile";

/** The profile page body. Reads the session, so render it inside a `<Suspense>`. */
async function ProfileSettings(): Promise<ReactElement> {
  const account = await getCurrentAccount();

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!account.ok) {
    throw new Error(account.error.message);
  }

  if (account.value === null) {
    redirect(SIGN_IN_PATH);
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <AccountAvatar account={account.value} className="size-16 text-lg" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">
              {account.value.displayName ?? "Your account"}
            </p>
            <p className="truncate text-sm text-slate-500">
              {account.value.email}
            </p>
          </div>
        </div>
        <ProfileForm account={account.value} />
      </section>

      {account.value.email === null ? null : (
        <PasswordSettings email={account.value.email} />
      )}

      <form action={signOut}>
        <SubmitButton variant="outline" data-testid="profile-sign-out">
          <LogOut className="size-4" aria-hidden />
          Sign out
        </SubmitButton>
      </form>
    </div>
  );
}

export { ProfileSettings };
