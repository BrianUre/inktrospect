import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { publicEnv, supabaseServerUrl } from "@/config/env";
import type { Database } from "@/types/database";

async function createClient(): Promise<SupabaseClient<Database>> {
  // The auth client checks token expiry against the clock, which Cache
  // Components only allows once the render is committed to request time.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    supabaseServerUrl,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Server Components can't write cookies; the proxy refreshes the
          // session before the page renders, so ignoring the write here is safe.
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            return;
          }
        },
      },
    },
  );
}

export { createClient };
