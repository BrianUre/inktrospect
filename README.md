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

See [CLAUDE.md](CLAUDE.md) for architecture and [DOCS.md](DOCS.md) for engineering standards.
