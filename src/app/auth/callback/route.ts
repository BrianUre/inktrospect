import { NextResponse, type NextRequest } from "next/server";

import { getDataAccess } from "@/data-access/server";
import { resolveRedirectPath } from "@/features/account/utils/redirect-path";
import { resolveRequestOrigin } from "@/features/account/utils/request-origin";

const CALLBACK_FAILED_PATH = "/sign-in?error=callback-failed";

/**
 * Google → here: trades the one-time code for a session cookie. Called by
 * the browser, following Google's redirect.
 * @param request Carries `code` and `next`.
 * @returns A redirect to `next`, or to the sign-in page when the exchange fails.
 */
async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const origin = resolveRequestOrigin(request.headers, request.nextUrl.origin);
  const code = searchParams.get("code");
  const next = resolveRedirectPath(searchParams.get("next"));

  // No code means the user cancelled at Google or the provider returned an error.
  if (code === null) {
    return NextResponse.redirect(new URL(CALLBACK_FAILED_PATH, origin));
  }

  const { session } = await getDataAccess();
  const exchanged = await session.exchangeSignInCode(code);

  if (!exchanged.ok) {
    return NextResponse.redirect(new URL(CALLBACK_FAILED_PATH, origin));
  }

  return NextResponse.redirect(new URL(next, origin));
}

export { GET };
