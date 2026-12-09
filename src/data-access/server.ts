import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

import {
  createDataAccess,
  type DataAccessInterface,
} from "./create-data-access";

/**
 * The stores for this request, acting as the signed-in visitor (RLS applies).
 * Built once per render; Server Actions and route handlers get a fresh set
 * per call. Called by pages, boards, Server Actions and the auth callback.
 * Reads the session, so a component calling it renders inside `<Suspense>`.
 */
const getDataAccess = cache(async (): Promise<DataAccessInterface> => {
  return createDataAccess(await createClient());
});

export { getDataAccess };
