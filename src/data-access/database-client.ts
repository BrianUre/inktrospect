import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

/** The client every store is built on. Only `src/data-access/` may name it. */
type DatabaseClient = SupabaseClient<Database>;

export type { DatabaseClient };
