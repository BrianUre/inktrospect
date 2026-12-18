# Inktrospect

@AGENTS.md

## Goal

Inktrospect is a journaling app. This repository is its Next.js rewrite, starting with the one
feature worth keeping from the previous app (`../journalink`): **prompts**. A visitor browses
journaling prompts one at a time, filters them by category or tag, and reads them in English,
Spanish or French. The same deck also deals **community prompts**: prompts users share, upvote
and report, next to our own **app prompts**. The prompts page is public; visitors can sign in with Google or with an email and password to get an
account and edit their profile. Signed-in users also get **Inspo**: a private backlog of ideas
to journal about, captured during the week and ticked off once written about. And they get the
**Journal**: entries written in a rich text editor, in answer to a prompt, an Inspo idea or
nothing at all. A journal starts out **standard** (stored plain, private to the user under
RLS, no setup); the user can make it **private**, which **end-to-end encrypts** it so that
nobody but the user (not even the database owner) can read it.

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
  (`get_collection_prompts`, `get_daily_prompt`, `get_popular_tags`, `get_categories`,
  `prompt_card`), prompt collections (`collections`, `collection_prompts`) with the
  community writes (`submit_community_prompt`, `delete_community_prompt`, `prompt_votes`,
  `prompt_reports`; see the migration header for reviewing reported prompts),
  plus `profiles` (one row per auth user, created by the `handle_new_user` trigger) and
  `inspo_ideas` (per-user ideas, insert rate limit in `enforce_inspo_idea_limits`), and the
  journal's `journal_keys` / `journal_entries` (each entry plain or ciphertext, see the
  migration header; the `enforce_journal_entry_form` trigger ties the form to the mode) with
  `reset_journal()`
- `supabase/seed.sql`: local seed data: the Journalink prompt set (5 categories, 283 prompts × 3 languages,
  original ids kept, no tags yet), all in the `app` collection
- `src/data-access/`: the data-access layer, the only code that touches the database client
  (an ESLint rule refuses `@supabase/*`, `@/lib/supabase/*` and `@/types/database` anywhere
  else). One store per domain (`SessionStore`, `ProfileStore`, `PromptStore`,
  `CommunityPromptStore`, `InspoStore`, `JournalStore`), with methods named for what they do,
  taking and returning the features' own types. `getDataAccess()` (`server.ts`, once per
  render) serves pages, boards, Server Actions and the auth callback; `getBrowserDataAccess()`
  (`browser.ts`) serves the decks' next batch and the journal's re-read while making it
  private. Every failure is a `DataAccessError` with a provider-neutral `kind` (`not-found`,
  `already-exists`, `conflict`, `rate-limited`, ...; SQLSTATEs are mapped in
  `data-access-error.ts`), which each feature's `*-write-failure.ts` turns into its own error.
  Row parsing (`prompt-rows.ts`, `journal-entry-columns.ts`) lives here too; `schema-types.ts`
  checks the features' enum unions against the generated schema. `refresh-session.ts` is what
  the proxy runs
- `src/features/prompts/`: the prompts feature. `/prompts` deals the app deck
  (`prompt-deck.tsx`) or, with `?collection=community`, the community deck
  (`community-prompt-deck.tsx`), switched by `collection-switch.tsx`. Both compose
  `prompt-carousel.tsx` (swipe, arrows, keyboard, category gradient, "Write about this") over
  `hooks/use-prompt-deck.ts` (shuffled rounds, prefetch, and in-place changes to dealt prompts).
  The community deck adds a "Community · by …" badge and the vote and report/delete controls on
  the card (`community-prompt-card.tsx`, `use-community-actions.ts`), and a share sheet whose
  new prompt is dealt in next
  - `api/get-prompt-filter-options.ts`: the filter menu's categories and popular tags
  - `actions/`: community writes (share, vote, report, delete own)
  - `utils/`: pure domain logic (filters, deck rounds, community input and error mapping); UI text in all three languages lives in `ui-copy.ts` / `community-copy.ts`,
    and actions return error codes that the client words in the page's language
  - `components/`, `hooks/`, `types/`, `fixtures/` (test data)
- `src/features/account/`: Google and email + password sign-in (`/sign-in`, `/sign-up`,
  `/forgot-password`, `/reset-password`), the header user menu and the profile page
  (`api/get-current-account.ts`, the session plus the profile once per render; `actions/` for
  sign-in/out and profile updates)
- `src/features/inspo/`: the Inspo backlog at `/inspo` (`actions/` for
  create/update/complete/reopen/delete); visitors see a preview with a sign-in link
- `src/features/journal/`: the journal at `/journal`, `/journal/new` and `/journal/[id]`
  - `crypto/`: browser-side only. Web Crypto AES-256-GCM, Argon2id via `hash-wasm`, WebAuthn
    PRF for passkeys, and `entry-codec.ts`, which reads either entry form and writes the one
    the journal's mode calls for
  - `actions/` writes (plain JSON or ciphertext, never decrypting); `utils/` holds the pure
    parts (entry payload, input shapes, recovery key format)
  - `components/journal-key-provider.tsx`: holds the unlocked key in memory, mounted in the
    root layout so it survives client navigation; `journal-gate.tsx` provides the open
    journal (`useJournalAccess()`: standard, or private and unlocked) or shows the unlock
    screen; `journal-home.tsx` offers "Make it private" (`journal-setup.tsx`) and, once
    private, encrypts leftover plain entries (`use-encrypt-plain-entries.ts`)
  - Tiptap (`@tiptap/react`, StarterKit) is the editor
- Prompts and Inspo open `/journal/new#prompt=&lang=&text=` / `#inspo=&text=`. The URL
  **fragment** carries the source because it never reaches the server; the journal reads it
  in the browser. `src/app/journal/new/page.tsx` wires in `completeInspoIdea` so the journal
  can offer "mark the idea as done" without importing Inspo. Cache Components keeps visited
  routes alive (hidden, state intact), so `new-journal-entry.tsx` starts a fresh draft once a
  saved new entry's page is hidden; otherwise the next new entry would reuse its id
- `src/proxy.ts`: refreshes the session cookie on every request (`refreshSession`)
- `src/app/auth/callback/route.ts`: exchanges the OAuth code for a session
- `src/app/auth/confirm/route.ts`: exchanges the token of an emailed link (confirm your
  address, choose a new password) for a session; the emails are `supabase/templates/`
- `src/types/database.ts`: generated; regenerate with `npm run db:types`, never edit by hand

## Decisions

- **Only `src/data-access/` talks to the database.** Pages, components, hooks and Server
  Actions call a store's methods; none of them import the client or the generated types. A
  new query is a new store method. Replacing Supabase means rewriting that folder only.
- **Prompt reads go through SQL functions (RPC)**, not table queries: random ordering, per-language
  joins and tag aggregation belong in Postgres. They are `SECURITY INVOKER`, so RLS still applies.
- **Content tables are read-only for `anon`/`authenticated`.** Writes need the service role
  (Supabase dashboard, seed or future admin tooling). The exception is user-owned data:
  a user may update their own `profiles` row, limited by RLS and a column grant to
  `display_name`, and fully manage their own `inspo_ideas` (RLS per user; `user_id` is never
  writable, it defaults to `auth.uid()`). Inserts are rate-limited in the database
  (20/minute, 1000 per user), raised as SQLSTATE `IN429`/`IN413`. Users also insert their own
  `prompt_votes` (and delete them) and `prompt_reports`, which take only a prompt id.
- **Profile and Inspo reads are plain table queries** under RLS; the RPC rule above is for
  prompt reads. Inspo ideas borrow the prompt categories (`category_id`, English names).
- **Auth**: Supabase Auth with Google OAuth (PKCE, cookie session via `@supabase/ssr`).
  Identity comes from `SessionStore.findSignedInUser()` (`getClaims()`, never `getSession()`). Anything reading the
  session renders inside `<Suspense>` (Cache Components), and every Server Action checks the
  session itself.
- **Email + password sign-in** sits next to Google. A new account must confirm its address
  before the first sign-in; the name asked at sign-up reaches `profiles` through
  `handle_new_user` (`full_name` metadata). Emailed links carry a token hash to our own
  `/auth/confirm`, so they work in any browser (the default PKCE link only works in the one
  that asked). There is no "current password" form: the profile page and "forgot password"
  both email a link to `/reset-password`, because a Google account may have no password and
  the auth service can't say whether it has. Sign-up and the password link answer the same
  whether or not the address has an account. Changing the password ends the user's other
  sessions (the auth service does that). It is unrelated to a private journal's passphrase.
  Supabase sends the emails, through Resend as its SMTP server in production and to Mailpit
  locally; the app has no email code. Both routes redirect on the request's Host
  (`resolveRequestOrigin`), because outside Vercel Next.js reports `localhost`.
- **Filter state is in the URL** (`?collection=&lang=&category=&tag=`); changing it
  re-renders the page on the server, and the deck resets via its `key`. Tags only apply to app
  prompts.
- **Prompts are grouped into collections** (many-to-many through `collection_prompts`); every
  listing reads through one. `app` holds ours, `community` holds user submissions. A new kind of
  grouping is a collection row, never a column. Moving a community prompt into `app` later is
  one more membership row. Saved prompts should become private per-user collections. Never
  call our prompts "official" anywhere; they are app prompts. **Every collection is read the
  same way**: `get_collection_prompts` deals a random batch of one collection, each row the card
  plus the vote and author columns, and the UI decides what to show (the app deck shows none of
  them). There is no sorted list; a shared prompt is dealt in next on the sharer's screen. The
  prompt of the day only uses `app`.
- **Community prompts**: a signed-in user shares one through `submit_community_prompt`
  (SECURITY DEFINER, so users still never write to the prompt tables). It goes live at once,
  credited to the profile display name unless posted anonymously (the author is always
  recorded; only other users don't see it). It's stored in the language the user picked and
  reads only in that language until translated; the `untranslated_prompts` view (service role
  only) lists visible prompts with missing languages, derived rather than flagged so a new
  language lists everything again. Upvotes only, never on your own prompt (`prompts.vote_count`
  kept by a trigger). Reports are limited to community prompts that aren't in `app`; the
  reporter stops seeing the prompt, and three reports set `hidden_at`, which hides it everywhere.
  Limits: 10 submissions per hour and 30 per day, 20 reports per day, duplicates (same text and
  language, any case) refused. Authors can delete a prompt while it's only in `community`.
- A feature's `api/` holds read functions composed from several store calls (none exist for a
  single call: the caller uses the store); `actions/` holds Server Actions (mutations).
- **A journal is standard until the user makes it private** (exactly when it has a recovery
  key). Standard entries are plain JSON (`preview`, `body`) under RLS, readable by whoever runs
  the database, and the UI says so. Making it private saves the key slots, then the browser
  encrypts each plain entry and swaps it in with `convertJournalEntry` (only if still plain);
  stopping halfway is safe, and the rest are encrypted the next time the journal is open. A
  trigger refuses plain writes to a private journal and encrypted ones to a standard journal
  (`IN409` / `JOURNAL_CHANGED`), so a tab left open can't undo it. There's no way back from
  private to standard (only `reset_journal()`, which erases everything).
- **A private journal is end-to-end encrypted. Never decrypt on the server.** A random 256-bit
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
  new after a reset); key changes and encrypted entry writes send it and the server refuses a
  stale one (`IN409` / `JOURNAL_CHANGED`). Sign-out ends with a full page load so no key survives in memory. Losing every method means the
  entries are gone; `reset_journal()` lets the user start over with an empty standard journal. Passkeys need a secure context:
  over `npm run dev:lan` (plain http on a LAN IP) only the passphrase and recovery key work.

## Roadmap (not built yet)

Saved prompts (favorite / for later, as private collections) → user tags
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
