# Inktrospect

Journaling prompts, one at a time. Next.js + Supabase, deployed serverless.

## Getting started

Requires Node 22+ and Docker (for the local Supabase stack).

```bash
npm install
npm run db:start              # starts Supabase locally, applies migrations + seed
cp .env.example .env.local    # paste API_URL and PUBLISHABLE_KEY from the output above
npm run dev                   # http://localhost:3000
```

Supabase Studio runs at http://127.0.0.1:57323.

### Google sign-in (local)

1. In Google Cloud Console, create an OAuth client of type **Web application** with the
   authorized redirect URI `http://127.0.0.1:57321/auth/v1/callback`.
2. `cp supabase/.env.example supabase/.env` and paste the client ID and secret.
3. Restart Supabase: `npm run db:stop && npm run db:start`.

Without these, the app runs normally, but the Google button fails at Google's consent screen.

### Email sign-in (local)

Needs no setup. The local stack sends no real email: the confirmation and password emails
land in Mailpit at http://127.0.0.1:57324. Their links point at `http://127.0.0.1:3000`
(`site_url` in `supabase/config.toml`), so open the app on that address rather than
`localhost`.

## Scripts

| Script             | What it does                                                  |
| ------------------ | ------------------------------------------------------------- |
| `npm run dev`      | Next.js dev server                                            |
| `npm run check`    | Full pipeline: format check → lint → typecheck → build → test |
| `npm run test`     | Vitest unit tests                                             |
| `npm run db:reset` | Re-apply migrations and seed                                  |
| `npm run db:types` | Regenerate `src/types/database.ts` from the local schema      |

## Deploying

1. Create a Supabase project, then `npx supabase link` and `npx supabase db push`.
2. Import the repo in Vercel and set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Google sign-in: create a production OAuth client (redirect URI
   `https://<project-ref>.supabase.co/auth/v1/callback`) and enter it under
   Authentication → Sign In / Providers → Google.
4. Under Authentication → URL Configuration, set the Site URL to the address visitors end up
   on (`https://www.<domain>` when the apex redirects to `www`) and add
   `https://<that host>/auth/callback**` to the redirect URLs. The `**` matters: the callback
   carries a `?next=` query, and a URL that isn't matched falls back to the Site URL without
   signing in. Add a wildcard for preview deployments if you want sign-in there.
5. Email sign-in sends its emails through [Resend](https://resend.com), as Supabase's SMTP
   server (Supabase's own mailer only allows a few emails per hour):
   - In Resend, add and verify the domain (it lists the DNS records to create) and create an
     API key limited to sending.
   - Authentication → Emails → SMTP Settings: host `smtp.resend.com`, port `465`, username
     `resend`, password the API key, sender `no-reply@<domain>`, sender name `Inktrospect`.
   - Authentication → Sign In / Providers → Email: turn on "Confirm email" and set the minimum
     password length to 8.
   - Authentication → Emails → Templates: paste `supabase/templates/confirmation.html` into
     "Confirm signup" and `supabase/templates/recovery.html` into "Reset password", with the
     subjects from `supabase/config.toml`. Their links go to `<Site URL>/auth/confirm`.
   - Authentication → Rate Limits: raise "emails per hour" from the default 30 as sign-ups grow.

See [CLAUDE.md](CLAUDE.md) for architecture and [DOCS.md](DOCS.md) for engineering standards.
