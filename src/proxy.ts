import type { NextRequest, NextResponse } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest): Promise<NextResponse> {
  return updateSession(request);
}

// Exported inline because Next.js reads `config` by static analysis.
export const config = {
  // Every route except Next.js internals and static files in `public/`.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
