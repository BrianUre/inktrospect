import type { NextRequest, NextResponse } from "next/server";

import { refreshSession } from "@/data-access/refresh-session";

/**
 * Runs before every matched request. Called by Next.js.
 * @param request The incoming request.
 * @returns The response, with the session cookie refreshed when it was expiring.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  return refreshSession(request);
}

// Exported inline because Next.js reads `config` by static analysis.
export const config = {
  // Every route except Next.js internals and static files in `public/`.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
