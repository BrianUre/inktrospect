import { NextResponse, type NextRequest } from "next/server";

import { getDataAccess } from "@/data-access/server";
import {
  resolveEmailLinkDestination,
  resolveEmailLinkType,
} from "@/features/account/utils/email-link";
import { resolveRequestOrigin } from "@/features/account/utils/request-origin";

const LINK_EXPIRED_PATH = "/sign-in?error=link-expired";

/**
 * Email link → here: trades the link's one-time token for a session cookie.
 * Unlike the OAuth code, the token works in any browser, so a link opened on
 * another device still signs in. Called by the browser, following the link in
 * a confirmation or password email (`supabase/templates/`).
 * @param request Carries `token_hash`, `type` and, for a confirmation, `next`.
 * @returns A redirect to `next` (a new account), to the new-password page (a
 *   password link), or to the sign-in page when the link no longer works.
 */
async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const origin = resolveRequestOrigin(request.headers, request.nextUrl.origin);
  const tokenHash = searchParams.get("token_hash");
  const type = resolveEmailLinkType(searchParams.get("type"));

  if (tokenHash === null || type === null) {
    return NextResponse.redirect(new URL(LINK_EXPIRED_PATH, origin));
  }

  const { session } = await getDataAccess();
  const confirmed = await session.confirmEmailLink(tokenHash, type);

  if (!confirmed.ok) {
    return NextResponse.redirect(new URL(LINK_EXPIRED_PATH, origin));
  }

  const destination = resolveEmailLinkDestination(type, {
    next: searchParams.get("next"),
    origin,
  });

  return NextResponse.redirect(new URL(destination, origin));
}

export { GET };
