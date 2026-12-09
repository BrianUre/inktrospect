# Coding Standards

These are the global coding standards for any project that adopts these guidelines. Every file written or modified must follow these rules.

---

## Table of Contents

### Meta & Workflow
- [Commit Authorship](#commit-authorship)
- [Security Practices](#security-practices)
- [Git](#git)
- [CI/CD](#cicd)
- [Working With Me](#working-with-me)

### Core Language
- [Language & Runtime](#language--runtime)
- [Syntax](#syntax)
- [Semantics & Types](#semantics--types)
- [Naming Conventions](#naming-conventions)
- [Functions](#functions)
- [Error Handling](#error-handling)
- [Documentation](#documentation)
- [Imports & Dependencies](#imports--dependencies)
- [Async & Concurrency](#async--concurrency)

### Architecture & Infrastructure
- [Libraries & Dependencies](#libraries--dependencies)
- [Module Organization](#module-organization)
- [Architecture Principles](#architecture-principles)
- [Database](#database)
- [Environment Variables](#environment-variables)

### Quality & Production
- [Testing](#testing)
- [Observability](#observability)
- [Production Readiness](#production-readiness)

### Technology-Specific
- [When Using React](#when-using-react)
- [When Using Next.js](#when-using-nextjs)
- [When Using NestJS](#when-using-nestjs)
- [When Using Tailwind CSS](#when-using-tailwind-css)
- [When Animating](#when-animating)
- [When Building UI](#when-building-ui)
- [When Building for the Web](#when-building-for-the-web)

---

## Commit Authorship

**CRITICAL — ABSOLUTE RULE:** Never add any reference to Claude, AI, or yourself in commit messages. This includes but is not limited to:
- `Co-Authored-By` trailers (e.g. `Co-Authored-By: Claude ...`)
- Any mention of Claude, Anthropic, AI, or LLM in commit messages, PR descriptions, or code comments
- Any AI attribution of any kind

Commits must appear as if written entirely by the human developer. No exceptions.

---

## Security Practices

Apply these to every file written or modified:

1. **Validate and sanitize inputs** — never trust external data blindly; type-check, coerce to expected types, and handle malformed input gracefully before using it.
2. **Always quote variables in shell contexts** — use `"$VAR"` not `$VAR`; prefer array-form process spawning over shell string interpolation.
3. **Block path traversal** — reject any file path containing `..` segments before performing filesystem operations.
4. **Use absolute paths** — resolve paths to absolute before passing them to filesystem calls or spawned processes.
5. **Skip sensitive files** — never read, write, or run tooling on `.env*`, `.git/`, private key files, certificates, or any file matching `private[_-]?key`.
6. **Rate-limit what is public or expensive** — unauthenticated actions (password reset, contact forms), AI-backed actions, and user-generated-content inserts get an explicit rate limit; the limit is a deliberate number, not an afterthought.

### Secrets Management

- **Never commit secrets** — use environment variables via Vercel/Supabase dashboards
- **Different secrets per environment** — dev, staging, and production must never share credentials
- **Never log sensitive data** — redact tokens, passwords, and PII before any logging call

---

## Git

- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `docs/skills:`, `test:`)
- **Merge strategy**: squash merge to main
- **Branch naming**: `feature/`, `bugfix/`, `hotfix/`, `chore/` prefixes

---

## CI/CD

**Platform**: GitHub Actions

**Required pipeline steps in order**:

1. Install dependencies
2. Lint
3. Type check
4. Build
5. Tests

Never skip or reorder these steps. Each step gates the next.

---

## Working With Me

### Decision Making
- **Uncovered patterns**: ask before deciding. When the code has no clear precedent for what you are about to build (a new kind of class, a new folder, a new pattern, a new place for something to live), ask before building it, even when one option looks obvious. This is the rule most often missed.
- **Code edits**: minimal changes only — do not refactor unrelated code
- **Formatting**: in a repo whose code predates its formatter config, run the formatter on single files (ones you created, or ones that were already formatted), never on a folder. A folder-wide run buries the change in reformatting of code nobody asked to touch.
- **Style conflicts**: ask which approach to take
- **New dependencies**: always ask before adding any new dependency

### When Uncertain
- State assumptions clearly
- Offer alternatives with trade-offs
- Flag risks
- When proposing a default, state its worst case (see [Visible Errors Over Silent Loss](#visible-errors-over-silent-loss))

### Priority Order
1. TypeScript compiler happiness (strict null checks, no implicit any)
2. Framework best practices (React 19, Next.js App Router, NestJS, Supabase conventions)
3. Project architecture rules (boundaries, patterns)
4. Personal style preferences (this document)

---

## Language & Runtime

- **TypeScript only** — no JavaScript files, ever
- Strict mode enabled (`strict: true` in tsconfig)
- `any` type: **forbidden** — use `unknown` if truly unknown
- Target: ES2022+, Node 20+

---

## Syntax

### Punctuation & Delimiters
- Semicolons: **always**
- Quotes: **double quotes**, backticks only for interpolation or multiline strings
- Trailing commas: **always** in multiline structures
- Braces: **always**, even for single-line `if`/`else`

### Declarations
- Variables: `const` by default, `let` only when reassigning, **never** `var`
- Functions: `function` keyword for named/exported functions, arrow functions for callbacks and inline expressions
- Exports: named exports preferred, default export only for a module's main export

### Operators
- Equality: strict only (`===`, `!==`)
- Nullish: prefer `??` over `||` for defaults
- Optional chaining: use when a value is genuinely optional

---

## Semantics & Types

### Type Annotations
- Return types: **always explicit**
- Type assertions (`as`, `!`): allowed rarely — must include a comment justifying the assertion

### Nullability
- Prefer `null` for explicit absence, not `undefined`
- Use `null` to mean "intentionally empty"

### Control Flow
- **Early returns** for guard clauses — avoid deep nesting
- **No nested `if` statements** — flatten logic with early returns; the only exceptions are mathematical formulas or algorithms that inherently require nested conditionals
- Single responsibility per function

---

## Naming Conventions

| What | Convention | Example |
|------|------------|---------|
| Files | kebab-case | `user-service.ts`, `track-card.tsx` |
| Variables / functions | camelCase | `trackCount`, `fetchUser` |
| Types / classes | PascalCase | `Track`, `UserService` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_RETRIES`, `DEFAULT_TIMEOUT` |
| Environment variables | SCREAMING_SNAKE_CASE | `DATABASE_URL`, `STRIPE_SECRET_KEY` |
| DB tables | snake_case, plural | `bookings`, `service_tiers` |
| DB columns | snake_case | `created_at`, `user_id` |

### Descriptiveness & Length
A name should say what the thing is. The reader should never have to decode a letter or expand an abbreviation.

- **No one-letter names** — this includes loop counters, callback parameters, and caught errors. Use `index`, `track`, `error` instead of `i`, `t`, `e`.
- **No abbreviations or truncations**, least of all of words that were already short — write `configuration`, `response`, `button`, `temporary` instead of `cfg`, `res`, `btn`, `tmp`. Established terms that are already words stay as they are (`id`, `url`, `api`).
- **Length below 20 characters is not a problem** — never shorten a name that is 20 characters or fewer just to make it shorter. Past that, check whether words are redundant; if they aren't, keep the long name.
- **Use the words the scope needs, and no more.** The container carries context, so the element doesn't have to repeat it. Looping over `redCars` gives you `car` — `redCar` adds nothing a reader didn't already have. Reach for the fuller name only when the shorter one would be ambiguous where it's used.

```typescript
// ✅ Good
redCars.forEach((car, index) => { ... });
const activeSubscriptions = subscriptions.filter((subscription) => subscription.isActive);

// ❌ Bad
redCars.forEach((c, i) => { ... });
const actSubs = subs.filter((s) => s.act);
```

### Prefixes & Suffixes
- Booleans: `is*`, `has*`, `should*`, `can*` — e.g. `isLoading`, `hasError`
- Event handlers: `handle*` for implementation, `on*` for props
- Interfaces: suffix with `Interface` — e.g. `UserInterface`, `BookingInterface`
- React props types: suffix with `Props` — e.g. `ButtonProps`, `ServiceCardProps`
- Hooks: `use*` prefix

---

## Functions

### Parameters
- **React components**: max 1 (props object)
- **Library functions**: max 2 positional, then an options object
- **General preference**: 1 parameter when possible

### Design
- No line-length limit — follow the **single responsibility principle**
- Destructure in the function signature, not the body:

```typescript
// ✅ Good
function createBooking({ serviceId, userId }: CreateBookingOptions): Result<Booking, Error> { ... }

// ❌ Bad
function createBooking(options: CreateBookingOptions): Result<Booking, Error> {
  const { serviceId, userId } = options;
}
```

---

## Error Handling

### Domain Logic
- Use `Result<T, E>` pattern — explicit success/failure types
- Never throw in pure domain logic

```typescript
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
```

### Infrastructure
- Exceptions are acceptable for I/O, external services, and unexpected failures
- Always catch at system boundaries (Server Actions, controllers, event handlers)

### Validation
- Validate at system boundaries using Zod
- Fail fast — reject invalid input before entering domain logic
- Return structured errors, not plain string messages

### All Errors Must Be Typed
- No generic `Error` throws in domain code
- Separate user-facing messages from internal error details

### Visible Errors Over Silent Loss
- **Prefer failing loudly, blocking, or alerting over dropping data.** A record that cannot be processed is kept and reported, never discarded quietly; a `catch` never swallows an error that means data was lost or not delivered. A blocked action with an alert is recoverable; a silent loss is found weeks later, if at all.
- **State a default's worst case.** When proposing a default (a fallback value, a timeout, a retry limit, what happens when a setting is missing), say what it does to the data in the worst case and who would notice. Prefer the default whose worst case is visible.

---

## Documentation

- **JSDoc on every method and function** — including constructors, private methods, and methods that implement an interface. It says what the method is for and **who calls it**, with `@param` for each parameter, `@returns`, and `@throws` for what it can throw. Types and classes get a one-line summary of what they represent. The code still reads on its own; the JSDoc is what a reader needs before opening the body.
- **TODOs**: `// @todo description`
- **Inline comments**: written above the line, full sentences, explain **WHY** not **WHAT**
- Delete commented-out code — it has no place in the codebase

---

## Imports & Dependencies

- **Paths**: absolute via path aliases (`@/...`)
- **Ordering**: enforced by the project linter's `organizeImports`
- **Type imports**: always use `import type` for type-only imports
- **Cross-feature imports**: forbidden

---

## Async & Concurrency

- `async`/`await` everywhere — no `.then()` chains
- `Promise.all` for independent parallel work, sequential `await` for dependent work
- `AbortController` for all cancellable operations
- No floating promises — always `await` or explicitly handle

---

## Libraries & Dependencies

### Philosophy
- **Prefer libraries** over custom code — less to maintain
- **Selection criteria**: well-known, actively maintained (>1k GitHub stars)
- **Adding new deps**: always ask before adding any new dependency
- **Working in an existing codebase**: if the project already uses a similar library, extend it rather than adding a new one

### Preferred Libraries

#### Core Stack
| Need | Preference | Notes |
|------|------------|-------|
| Framework | Next.js (App Router) | Server Components by default |
| Database & Auth | Supabase | Client SDK for data, Supabase Auth for identity |
| Payments | Stripe | Checkout, subscriptions, Customer Portal |
| Hosting | Vercel | Edge-optimized |

#### Utilities
| Need | Preference | Notes |
|------|------------|-------|
| Date/time | `dayjs` | Lightweight, immutable |
| Validation/parsing | `zod` | Schemas, parsing, type inference |
| ID generation | `nanoid` | Smaller and URL-safe vs uuid |

#### React State & Data
| Need | Preference |
|------|------------|
| Server state | The data-access layer, Supabase client SDK inside (realtime subscriptions where needed) |
| Client state (simple) | React Context |
| Client state (complex) | Zustand |
| Forms | React Hook Form + Zod |
| URL state | nuqs |

#### Styling & UI
| Need | Preference |
|------|------------|
| Styling | Tailwind CSS |
| Class variants | CVA (class-variance-authority) |
| Class merging | `tailwind-merge` via `cn()` helper |
| Conditional classes | `clsx` (used inside `cn()`) |
| Animation | Framer Motion |
| Animation (advanced) | GSAP |
| Primitives | Radix UI |
| Components | shadcn/ui |
| Icons | Lucide React |
| Toasts | Sonner |

### Boundaries: Custom vs Library

**Write custom code for**:
- Simple array/object transformations
- Type guards and narrowing
- Project-specific utilities

**Always use a library for**:
- Date/time manipulation — `dayjs`
- Complex validation schemas — `zod`
- Animation/transitions — Framer Motion
- Form handling — React Hook Form
- Authentication flows — Supabase Auth

### Decision Tree

```
Is this functionality needed?
│
├─ Already implemented in the codebase?
│   └─ YES → Reuse/extend it
│
├─ A library already installed handles it?
│   └─ YES → Use it
│
├─ On the preferred list above?
│   └─ YES → Ask first, then install and use it
│
├─ Simple enough for custom code?
│   └─ YES (type guards, simple transforms) → Write custom
│
└─ Not on preferred list, not simple?
    └─ ASK ME for guidance
```

---

## Module Organization

Bulletproof React pattern adapted for Supabase:

```
src/
├── app/              # Next.js App Router
├── components/       # Shared components
├── config/           # Global config (env validation, constants)
├── features/         # Feature-based modules ⭐
│   └── <feature>/    # One folder per feature — repeat this shape
│       ├── actions/   # Server Actions (only if the feature has mutations)
│       ├── components/
│       ├── hooks/
│       ├── types/
│       └── utils/
├── hooks/            # Shared hooks
├── lib/              # Preconfigured libraries
│   ├── supabase/     # Supabase client (browser + server), used only by the data-access layer
│   └── stripe/       # Stripe config
├── stores/           # Global state (Zustand)
├── types/            # Shared types
└── utils/            # Shared utilities
supabase/
├── functions/        # Edge Functions (Stripe webhook)
└── migrations/       # Database migrations
```

### Rules
- One concept per file, strictly
- Barrel/index files: only for public API re-exports, no logic
- Cross-feature imports: forbidden
- Unidirectional flow: shared → features → app

---

## Architecture Principles

### Pattern
Bulletproof React adapted for Next.js App Router + Supabase.

### Data Flow
- **Reads**: through the data-access layer (see below), which uses the Supabase client SDK — from Server Components for the initial load, from client components for realtime/interactive data
- **Writes**: Server Actions for mutations that touch Stripe; other DB writes through the data-access layer, protected by RLS
- **Webhooks**: Supabase Edge Function receives Stripe events and writes to DB

### Data Access
- **One dedicated data-access layer per app.** It declares its own methods, named for what they do (`findOrdersOfCustomer`, `markInvoiceSent`), taking and returning the project's own types, and uses the ORM or SDK client (Prisma, Supabase, TypeORM, ...) inside them.
- **Nothing outside it imports or calls the ORM or SDK client** — not a component, a Server Action, a controller, a service, a route or a plain function. They call the layer's methods. Replacing the database provider then means rewriting that layer only.
- **A thin wrapper that only forwards the SDK does not count.** A method that takes a query builder, a filter object in the SDK's own shape, or returns the SDK's own row types leaks the provider through the layer; the method signature speaks the project's language.
- **Where the layer lives** is part of the project's architecture: a module of its own in a NestJS API (see [When Using NestJS](#when-using-nestjs)); in another stack, decide it once per project and ask if there is no precedent. The test suite's own database helper is the one other place that uses the client (see [Backend Integration Testing](testing/backend-integration-testing.md#the-test-database)).

### Boundaries
- Strictly enforced — no exceptions
- Domain logic lives in dedicated classes under `features/`
- UI components never contain business logic
- Server Actions and controllers are thin — they validate input, check auth, call domain logic, and return results

---

## Database

### Naming Conventions
| Element | Convention | Example |
|---------|------------|---------|
| Tables | snake_case, plural | `bookings`, `service_tiers` |
| Columns | snake_case | `created_at`, `user_id` |
| Indexes | `table_columns_idx` | `bookings_user_id_idx` |
| Foreign keys | `fk_table_referenced_table` | `fk_bookings_users` |
| Unique constraints | `table_columns_unique` | `users_email_unique` |

### Migrations
- Managed via **Supabase CLI** (`supabase migration new`, `supabase db push`)
- **Commit migrations to source control** — always
- **Never edit applied migrations** — create a new one instead

### Security
- **Row-Level Security (RLS)** on all tables — this is the primary authorization boundary
- **Parameterized queries always** — Supabase client SDK handles this
- **Service role key** only used server-side (Edge Functions, Server Actions) — never exposed to the client
- **`anon` key** is safe for the browser — RLS enforces access

---

## Environment Variables

### Required Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=         # Safe for browser
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # Safe for browser (RLS enforced)
SUPABASE_SERVICE_ROLE_KEY=        # Server-only — bypasses RLS

# Stripe
STRIPE_SECRET_KEY=                # Server-only
STRIPE_WEBHOOK_SECRET=            # Edge Function only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY= # Safe for browser

# Sentry
NEXT_PUBLIC_SENTRY_DSN=           # Safe for browser; the SDK is disabled when unset
SENTRY_ORG=                       # Build-time only — source map upload
SENTRY_PROJECT=                   # Build-time only — source map upload
SENTRY_AUTH_TOKEN=                # Build-time only — source map upload, never commit
```

### Rules
- **Naming**: `SCREAMING_SNAKE_CASE` for all environment variables
- **Client-safe vars**: prefix with `NEXT_PUBLIC_` only when intentional
- **Validate at app startup** using a Zod schema — fail fast if required vars are missing
- **Never expose secrets in client bundles** — use `server-only` imports
- **Document all variables** in a committed `.env.example` file

---

## Testing

### Tools
| Type | Tool |
|------|------|
| Unit / Integration | Vitest |
| Backend (NestJS) unit / integration | Jest, with the [test context](testing/test-context-for-jest.md) |
| Components | React Testing Library |
| E2E | Playwright |
| Visual | Storybook |

### Coverage
- **80%+ coverage required**
- Focus on critical paths and business logic
- Don't chase 100%

### Structure (Setup / Act / Assert / Cleanup)

```typescript
describe("when [condition]", () => {
  it("[ID] [doing the action] [causes the consequence]", () => {
    // Setup
    // Act
    // Assert
    // Cleanup (only when needed — an empty stage is omitted)
  });
});
```

The stages are defined in [Testing Standards](testing/testing-standards.md),
which is authoritative. The backend guides apply it:
[Backend Unit Testing](testing/backend-unit-testing.md) and
[Backend Integration Testing](testing/backend-integration-testing.md).

### Principles
- **Test behavior, not implementation** — black-box through the public interface; don't test internal state
- **Mock at boundaries only** — the data-access layer or the client it wraps, outside systems (Stripe SDK, email senders, other services); mocks live in their own file
- **Fixtures, never inline data** — every value a test uses or asserts against comes from a fixtures file; a plain value for static data, a function for anything produced at call time
- **Assert the minimum that proves the behavior** — shape and code over exact copy; never an assertion or a `test()` inside a loop
- **Tests receive what they work on** — rows, signed-in callers, page objects and fakes come from the test's context; a `describe` states its precondition once ([The Test Context](testing/testing-standards.md#the-test-context))
- **Name tests with an ID, then action and consequence** — `ORD-PRD-001 adding a product to an order lists it in the order's product list`
- **The test plan follows the suite** — every test ID has a row in the project's test plan, changed in the same piece of work as the spec; a removed test's row is marked retired with the reason, never deleted ([Testing Standards](testing/testing-standards.md#every-test-has-an-id))
- **Tests live in central folders, one kind per folder** — not beside the source:

  ```
  src/test/
  ├── unit/<subject>/    unit specs, one folder per subject
  ├── integration/       specs against the local database, one file per subject
  ├── fixtures/          data: values and builders a test uses or asserts against
  ├── mocks/             stand-ins for services and outside systems
  └── support/           code tests use that is not a test: test contexts, read
                         helpers, the test app, the test database
  ```

  Nothing sits loose at the root of `test/`. No spec file comes near 1,000 lines; split it by subject. End-to-end specs keep their own root, `e2e/<page>/<feature>/` (see [Playwright End-to-End Testing](testing/playwright-e2e.md)).
- **No `if` statements in tests**

### What to Test
| Layer | Test Type | Focus |
|-------|-----------|-------|
| Domain | Unit | Pure logic, no mocks needed |
| Server Actions | Integration | Input validation, domain calls |
| API routes / controllers | Integration | Auth, input validation, the database, calls to outside systems |
| UI Components | Component | User interactions, accessibility |
| Full App | E2E | Critical user journeys only |

---

## Observability

| Purpose | Tool |
|---------|------|
| Error tracking | Sentry |
| Web vitals | Vercel Analytics |

### Logging Principles
- **Structured JSON logs** in Edge Functions
- **Never log PII or secrets**
- **Log at boundaries** — Server Actions, controllers, Edge Functions, scheduled jobs, external service calls

---

## Production Readiness

### Performance
- Lazy loading / code splitting where supported
- Image optimization via `next/image`
- Vercel handles caching and CDN

### Deployment
- Vercel handles builds and deploys from `main`
- Supabase Edge Functions deployed via Supabase CLI
- Database migrations applied via Supabase CLI before deploy

---

## When Using React

### Components
- Function components only — no classes
- One component per file (small private helpers may be colocated)
- Props destructured in the function signature

**Composition over configuration**:
```tsx
// ✅ Good
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
</Card>

// ❌ Bad — prop drilling
<Card title="Title" body="Content" footer="..." />
```

### State Management
| State Type | Solution | When |
|------------|----------|------|
| Server/async | The data-access layer (Supabase client SDK inside) | DB reads, realtime |
| Client (simple) | React Context | Theme, preferences, 2–3 consumers |
| Client (complex) | Zustand | Cross-component state, >3 consumers |
| Forms | React Hook Form + Zod | Any form with validation |
| URL state | nuqs | Filters, pagination, shareable state |

### Hooks
**Memoization** — only when there is a measured need. Never premature optimization.

Custom hooks:
- Shared hooks → `src/hooks/`
- Feature-specific hooks → colocate in the feature folder
- Always prefix with `use`

### Rendering Patterns
```tsx
// Early return for loading/error states
if (isLoading) return <Skeleton />;
if (error) return <ErrorState error={error} />;
return <Content data={data} />;

// Always use stable keys
{items.map((item) => (
  <ItemCard key={item.id} item={item} />
))}
```

### Event Handlers
- `handle*` for implementation — e.g. `handleBook`
- `on*` for props — e.g. `onClick`, `onBook`

---

## When Using Next.js

- Use **App Router** (not Pages Router)
- Default to **Server Components**; use `Suspense` for streaming
- **Server Actions** for mutations, organized by feature in `actions/` folders
- Colocate components within route segments when they are route-specific
- Use route groups `(groupName)` for organization without URL impact
- Protected route groups check the session in their `layout.tsx` and redirect unauthenticated users; roles for admin routes are checked server-side, never only in the UI

### Special Files
| File | Purpose |
|------|---------|
| `page.tsx` | Route entry point |
| `layout.tsx` | Shared UI wrapper |
| `loading.tsx` | Loading state |
| `error.tsx` | Error boundary |
| `not-found.tsx` | 404 handling |

---

## When Using NestJS

### Module Structure
- **One folder per Nest module**, holding `<name>.module.ts`, `<name>.controller.ts` when the module has routes, `<name>.service.ts`, and the module's own types and constants (`<name>.types.ts`). Nothing else.
- **No "handler", "helper" or "manager" classes beside the service.** A class that is not the module's service is a sign the work belongs to another module, or to the service itself.
- **Work that belongs to another concern goes to the module that owns it**: calls to an outside system to that system's client module, emails and SMS to the notifications module, guards and tokens to the auth module, database access to the data-access module. A module never grows its own copy of another module's job.

```
src/
├── <module>/                    # e.g. orders/, invoices/, customers/
│   ├── <module>.module.ts
│   ├── <module>.controller.ts   # only if the module has routes
│   ├── <module>.service.ts
│   └── <module>.types.ts        # the module's own types and constants
├── <data-access module>/        # the only code that uses the ORM client (see Data Access)
├── auth/                        # guards, token checks, the API's own token
├── notifications/               # every email and SMS
├── <outside system>/            # every call to one outside system
└── test/                        # all specs and test support (see Testing)
```

### Controllers and Services
- **Controllers are thin** — DTO validation through the `ValidationPipe`, auth through guards, one call to a service, return its result.
- **Services hold the module's logic** and get their data from the data-access module, never from the ORM client (see [Data Access](#data-access)). Controllers, guards, interceptors and plain functions never touch data directly either.

### Testing
- Jest, with a test context per suite: [Backend Unit Testing](testing/backend-unit-testing.md) for controllers and services in isolation, [Backend Integration Testing](testing/backend-integration-testing.md) for the real app against a local database.

---

## When Using Tailwind CSS

- **Never** string-concatenate dynamic class names — it breaks purging:
  ```typescript
  // ❌ Bad
  className={`bg-${color}-500`}

  // ✅ Good
  const bgColor = isActive ? "bg-blue-500" : "bg-gray-500";
  ```
- Use `cn()` (tailwind-merge + clsx) for all conditional class logic
- Use `cva()` for component variants
- Mobile-first responsive design: `sm:`, `md:`, `lg:` prefixes
- Prefer Tailwind utilities over custom CSS
- Class ordering enforced by `prettier-plugin-tailwindcss`

---

## When Animating

### Tool Selection
| Complexity | Tool |
|------------|------|
| Complex / orchestrated | Framer Motion |
| Advanced timelines | GSAP |
| Simple transitions | CSS transitions via Tailwind |

### Duration Philosophy
| Animation Type | Duration |
|----------------|----------|
| Micro-interactions | 150ms |
| Component enter | 200ms |
| Component exit | 150ms |
| Page transitions | 250ms |
| Complex sequences | 300–400ms max |

### Performance Rules
- Respect `prefers-reduced-motion` — always
- No animation on first paint (preserves LCP)
- GPU-accelerated properties only: `transform` and `opacity`
- Never animate `width`, `height`, `top`, or `left`
- Stagger list items for perceived performance

### Code Organization
Centralize animation definitions in `lib/animations/variants.ts`.

---

## When Building UI

### Interactive States
Every interactive element must cover all states:

| State | Implementation |
|-------|----------------|
| Hover | Subtle background/color shift |
| Active / Pressed | Slightly darker, scale down slightly |
| Focus-visible | Ring outline (keyboard navigation) |
| Disabled | Reduced opacity, `cursor-not-allowed` |
| Loading | Spinner, interaction disabled |

### Feedback & States
| State | Pattern |
|-------|---------|
| Empty | Illustration + helpful message + CTA |
| Error | Clear message + recovery action |
| Success | Toast notification or inline feedback |
| Destructive action | Confirmation dialog |

### Design System Consistency

**Spacing Scale** (Tailwind only — never arbitrary values):
```
4px  (1)  — tight spacing
8px  (2)  — related elements
12px (3)  — grouped content
16px (4)  — section padding
24px (6)  — card padding
32px (8)  — section gaps
48px (12) — major sections
64px (16) — page sections
```

### Icons & Toasts
- Icons: **Lucide React** — consistent sizes: 16px, 20px, 24px, 32px
- Toasts: **Sonner**
- Icon-only buttons must always have a tooltip with an accessible label

### Micro-Details
- Truncate long text with ellipsis and a tooltip showing the full value
- Skeletons must match the exact final layout dimensions
- Images use blur placeholder while loading
- Responsive text sizing: `text-sm md:text-base`

### Polish Checklist
- [ ] All interactive elements have hover/active/focus states
- [ ] Disabled states are visually clear
- [ ] Loading states for all async actions
- [ ] Empty states have illustration and CTA
- [ ] Error states have a recovery action
- [ ] Destructive actions require confirmation
- [ ] Spacing uses Tailwind scale consistently
- [ ] Icons are consistently sized
- [ ] Long text truncates gracefully
- [ ] Skeletons match final layout dimensions
- [ ] Images have blur loading placeholders
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Icon-only buttons have tooltips

---

## When Building for the Web

### Accessibility (WCAG 2.1 AA)
| Requirement | Implementation |
|-------------|----------------|
| Semantic HTML | `nav`, `main`, `article`, `section`, `header`, `footer` |
| ARIA labels | All interactive elements must have accessible names |
| Keyboard navigation | All functionality reachable via keyboard |
| Focus management | Manage focus on route changes and modal open/close |
| Color contrast | Minimum 4.5:1 for normal text, 3:1 for large text |

### Core Web Vitals Targets
| Metric | Target |
|--------|--------|
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |

### E2E Testing (Playwright)
The full guide is [Playwright End-to-End Testing](testing/playwright-e2e.md); these are the rules in one breath.
- **Locate by test ID, never by text** — every ID comes from the single `TEST_IDS` registry imported by both the component and the page object
- **Page Object Model**, composed parent → child, one class per view or dialog; locators and navigation helpers only, never assertions or test data
- **Page objects arrive as fixtures**; a spec never constructs one
- **Fixtures prepare data, specs navigate** — data fixtures insert rows and clean up around the test; getting to the subject is the spec's Setup stage
- **`expect` only in spec files** — support code waits with `waitFor()`
- Cover happy paths and key error states; one scenario, one reason to fail, per spec
