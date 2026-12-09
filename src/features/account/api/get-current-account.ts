import { cache } from "react";

import type { DataAccessError } from "@/data-access/data-access-error";
import { getDataAccess } from "@/data-access/server";
import { err, ok, type Result } from "@/types/result";

import type { AccountInterface } from "../types/account";

/**
 * The request's account: identity from the session, editable data from the
 * profile. Read once per render, because the header shows it twice (inline
 * control and mobile menu). Called by the header, the profile and sign-in
 * pages, and the community deck. Reads the session, so render inside `<Suspense>`.
 * @returns The account, or `null` for a visitor.
 */
const getCurrentAccount = cache(
  async (): Promise<Result<AccountInterface | null, DataAccessError>> => {
    const { session, profiles } = await getDataAccess();
    const user = await session.findSignedInUser();

    if (user === null) {
      return ok(null);
    }

    const profile = await profiles.findProfile(user.id);

    if (!profile.ok) {
      return err(profile.error);
    }

    return ok({
      id: user.id,
      email: user.email,
      displayName: profile.value?.displayName ?? null,
      avatarUrl: profile.value?.avatarUrl ?? null,
    });
  },
);

export { getCurrentAccount };
