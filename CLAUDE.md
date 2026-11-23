# Inktrospect

@AGENTS.md

## Goal

Inktrospect is a journaling app. This repository is its Next.js rewrite, starting with the one
feature worth keeping from the previous app (`../journalink`): **prompts**. A visitor browses
journaling prompts one at a time, filters them by category or tag, and reads them in English,
Spanish or French. The prompts page is public; visitors can sign in with Google to get an
account and edit their profile. Signed-in users also get **Inspo**: a private backlog of ideas
to journal about, captured during the week and ticked off once written about. And they get the
**Journal**: entries written in a rich text editor, in answer to a prompt, an Inspo idea or
nothing at all, **end-to-end encrypted** so that nobody but the user (not even the database
owner) can read them.

**Read [DOCS.md](DOCS.md) before changing anything.** It indexes the engineering standards,
skill docs and vendor references this project follows.

## Stack

- **Next.js 16** (App Router, Cache Components, Turbopack): read `node_modules/next/dist/docs/`
  before using an API you haven't checked; this version differs from older training data
- **Supabase**: Postgres with RLS, queried with `@supabase/supabase-js` / `@supabase/ssr`.
  Local stack via the Supabase CLI on ports **573xx** (API `57321`, DB `57322`, Studio `57323`)
- **Tailwind CSS 4**, CVA, `cn()`, Framer Motion, Lucide, Sonner, nuqs (URL state)
- **Zod** at boundaries, **Vitest** for unit tests
- Serverless deploy target: **Vercel** + hosted Supabase

## Layout

- `supabase/migrations/`: schema, RLS policies and the SQL query functions
  (`get_random_prompts`, `get_daily_prompt`, `get_popular_tags`, `get_categories`, `prompt_card`),
  plus `profiles` (one row per auth user, created by the `handle_new_user` trigger) and
  `inspo_ideas` (per-user ideas, insert rate limit in `enforce_inspo_idea_limits`), and the
  journal's `journal_keys` / `journal_entries` (ciphertext only, see the migration header) with
  `reset_journal()`
- `supabase/seed.sql`: local seed data: the official Journalink prompt set (5 categories, 283 prompts × 3 languages,
  original ids kept, no tags yet)
- `src/features/prompts/`: the prompts feature
  - `api/`: read functions that take a Supabase client, used by the server page and by the
    client deck to load more
  - `utils/`: pure domain logic (filters, deck paging, parsing)
  - `components/`, `hooks/`, `types/`, `fixtures/` (test data)
- `src/features/account/`: Google sign-in, the header user menu and the profile page
  (`api/get-account.ts`, `actions/` for sign-in/out and profile updates)
- `src/features/inspo/`: the Inspo backlog at `/inspo` (`api/` reads, `actions/` for
  create/update/complete/reopen/delete); visitors see a preview with a sign-in link
- `src/features/journal/`: the encrypted journal at `/journal`, `/journal/new` and
  `/journal/[id]`
  - `crypto/`: everything that touches keys or plaintext, browser-side only (Web Crypto
    AES-256-GCM, Argon2id via `hash-wasm`, WebAuthn PRF for passkeys)
  - `api/` reads and `actions/` writes see ciphertext only; `utils/` holds the pure parts
    (entry payload, input shapes, recovery key format)
  - `components/journal-key-provider.tsx`: holds the unlocked key in memory, mounted in the
    root layout so it survives client navigation; `journal-gate.tsx` shows setup / unlock /
    the content
  - Tiptap (`@tiptap/react`, StarterKit) is the editor
- Prompts and Inspo open `/journal/new#prompt=&lang=&text=` / `#inspo=&text=`. The URL
  **fragment** carries the source because it never reaches the server; the journal reads it
  in the browser. `src/app/journal/new/page.tsx` wires in `completeInspoIdea` so the journal
  can offer "mark the idea as done" without importing Inspo
- `src/proxy.ts`: refreshes the Supabase session cookie on every request
- `src/app/auth/callback/route.ts`: exchanges the OAuth code for a session
- `src/types/database.ts`: generated; regenerate with `npm run db:types`, never edit by hand

## Decisions

- **Reads go through SQL functions (RPC)**, not table queries: random ordering, per-language
  joins and tag aggregation belong in Postgres. They are `SECURITY INVOKER`, so RLS still applies.
- **Content tables are read-only for `anon`/`authenticated`.** Writes need the service role
  (Supabase dashboard, seed or future admin tooling). The exception is user-owned data:
  a user may update their own `profiles` row, limited by RLS and a column grant to
  `display_name`, and fully manage their own `inspo_ideas` (RLS per user; `user_id` is never
  writable, it defaults to `auth.uid()`). Inserts are rate-limited in the database
  (20/minute, 1000 per user), raised as SQLSTATE `IN429`/`IN413`.
- **Profile and Inspo reads are plain table queries** under RLS; the RPC rule above is for
  prompt reads. Inspo ideas borrow the prompt categories (`category_id`, English names).
- **Auth**: Supabase Auth with Google OAuth (PKCE, cookie session via `@supabase/ssr`).
  Identity comes from `supabase.auth.getClaims()`, never `getSession()`. Anything reading the
  session renders inside `<Suspense>` (Cache Components), and every Server Action checks the
  session itself.
- **Filter state is in the URL** (`?lang=&category=&tag=`); changing it re-renders the page on
  the server, and the deck resets via its `key`.
- `api/` holds read functions; `actions/` holds Server Actions (mutations).
- **The journal is end-to-end encrypted. Never decrypt on the server.** A random 256-bit
  journal key is made in the browser at setup and never leaves it unwrapped. `journal_keys`
  stores it wrapped (AES-GCM) once per unlock method: the recovery key (160 random bits, HKDF;
  always present, replaceable, never deletable), an optional passphrase (Argon2id, 64 MiB,
  3 passes, ≥ 12 characters) and any number of passkeys (WebAuthn PRF output, HKDF; up to 10).
  Each entry is two ciphertexts, a preview for the list and the body (Tiptap JSON), both bound
  through AES-GCM associated data to `user:entry:part`; the entry id is a browser-made UUID for
  that reason. The prompt or Inspo text an entry answers arrives in the URL fragment and is
  copied _inside_ the ciphertext, so the server only learns timestamps and sizes. Changing unlock methods re-asks for an
  existing one, because the session key is non-extractable. The unlocked key is tied to its
  journal by the recovery slot's id (the "vault id": kept when the recovery key is replaced,
  new after a reset); key changes send it and the server refuses a stale one (`IN409` /
  `JOURNAL_CHANGED`). Sign-out ends with a full page load so no key survives in memory. Losing every method means the
  entries are gone; `reset_journal()` lets the user start over. Passkeys need a secure context:
  over `npm run dev:lan` (plain http on a LAN IP) only the passphrase and recovery key work.

## Roadmap (not built yet)

Saved prompts (favorite / for later) → user tags
→ admin prompt editor → AI translation of new prompts. The old implementation of each lives in
`../journalink/back/src/models/` for reference.

## Commands

```bash
npm run db:start   # start local Supabase (prints keys)
npm run db:reset   # re-apply migrations + seed
npm run db:types   # regenerate src/types/database.ts
npm run dev        # http://localhost:3000
npm run dev:lan    # same, reachable from other LAN devices (ports 3000 + 57321; prints portproxy steps under WSL NAT)
npm run check      # format:check → lint → typecheck → build → test
```
