import { NextResponse, type NextRequest } from "next/server";

import { resolveRedirectPath } from "@/features/account/utils/redirect-path";
import { createClient } from "@/lib/supabase/server";

const CALLBACK_FAILED_PATH = "/sign-in?error=callback-failed";

/** Google → Supabase → here: trades the one-time code for a session cookie. */
async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = resolveRedirectPath(searchParams.get("next"));

  // No code means the user cancelled at Google or the provider returned an error.
  if (code === null) {
    return NextResponse.redirect(new URL(CALLBACK_FAILED_PATH, origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL(CALLBACK_FAILED_PATH, origin));
  }

  return NextResponse.redirect(new URL(next, origin));
}

export { GET };
