"use server";

import { getDataAccess } from "@/data-access/server";

/**
 * Ends the session on this device only; other devices stay signed in. The
 * caller leaves the page with a full load (see `useSignOut`), not a redirect
 * from here, so nothing held in memory survives the sign-out.
 */
async function signOut(): Promise<void> {
  const { session } = await getDataAccess();
  await session.signOutOnThisDevice();
}

export { signOut };
