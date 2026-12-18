/**
 * The origin the browser used for this request. Outside Vercel, Next.js builds
 * a route handler's URL from the server's own hostname (`localhost`), so a
 * redirect built on it leaves the host the session cookie was just set for
 * (`127.0.0.1`, a LAN address). The Host header is what the browser asked for.
 * Called by the `/auth/callback` and `/auth/confirm` routes.
 * @param headers The request's headers.
 * @param fallbackOrigin The origin Next.js gives the request, used when no host is sent.
 * @returns The origin to redirect on.
 */
function resolveRequestOrigin(
  headers: Headers,
  fallbackOrigin: string,
): string {
  const host = headers.get("x-forwarded-host") ?? headers.get("host");

  if (host === null) {
    return fallbackOrigin;
  }

  const protocol =
    headers.get("x-forwarded-proto") ??
    new URL(fallbackOrigin).protocol.replace(":", "");

  return `${protocol}://${host}`;
}

export { resolveRequestOrigin };
