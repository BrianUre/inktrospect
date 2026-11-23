import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/result";

import type { AccountInterface } from "../types/account";
import type { AccountFetchError } from "../types/errors";
import { getAccount } from "./get-account";

/**
 * The request's account, read once per render. The header shows it twice (inline
 * control and mobile menu), and both should share a single lookup.
 */
const getCurrentAccount = cache(
  async (): Promise<Result<AccountInterface | null, AccountFetchError>> => {
    const supabase = await createClient();
    return getAccount(supabase);
  },
);

export { getCurrentAccount };
