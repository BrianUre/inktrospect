import { createClient } from "@/lib/supabase/client";

import {
  createDataAccess,
  type DataAccessInterface,
} from "./create-data-access";

let browserDataAccess: DataAccessInterface | null = null;

/**
 * The stores for client components, acting with the browser's own session
 * (RLS applies). Call it from an event or effect, not during render, so it
 * only ever runs in the browser. Called by the prompt decks (next batch) and
 * by the journal while making it private (re-reading an entry).
 */
function getBrowserDataAccess(): DataAccessInterface {
  browserDataAccess ??= createDataAccess(createClient());

  return browserDataAccess;
}

export { getBrowserDataAccess };
