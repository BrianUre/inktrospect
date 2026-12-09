import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { publicEnv, supabaseServerUrl } from "@/config/env";
import type { Database } from "@/types/database";

/**
 * Refreshes an expiring session before the request reaches a page. Server
 * Components can't write cookies, so this is where refreshed tokens are saved.
 * Called by the proxy (`src/proxy.ts`) on every request.
 * @param request The incoming request, whose cookies carry the session.
 * @returns The response to continue with, carrying any refreshed cookies.
 */
async function refreshSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    supabaseServerUrl,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // The page reads cookies from the request, so it must see the
          // refreshed tokens too, not only the browser.
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
          // Supabase sends no-store cache headers so a CDN never shares a session cookie.
          Object.entries(headers).forEach(([key, value]) => {
            response.headers.set(key, value);
          });
        },
      },
    },
  );

  // Nothing may run between creating the client and this call, or a refresh
  // can race and sign the user out at random.
  await supabase.auth.getClaims();

  return response;
}

export { refreshSession };
