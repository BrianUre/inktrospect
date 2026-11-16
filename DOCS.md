# Documentation Index

**Consult this file before making any changes to the codebase.** It is the single entry point to the engineering guidelines, architectural patterns, skill definitions, and tool reference material in this repository. These documents are project-agnostic — they describe how to build, not any one product.

---

## Coding Standards

The rules that apply to every file written or modified in any project that adopts these guidelines.

- [Coding Standards](docs/coding-standards.md) — TypeScript conventions, naming, error handling, testing, libraries, module organization, and all technology-specific rules.

---

## Skills

Each skill doc defines a role, its responsibilities, what it owns, patterns to follow, and a checklist for quality. **Before working on a specific aspect of an app, read the relevant skill doc.**

| Skill                   | File                                                                             | Scope                                                                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend Designer       | [docs/skills/skill-frontend-designer.md](docs/skills/skill-frontend-designer.md) | Reusable components, styling, variants, accessibility, animation. Owns `src/components/` and visual consistency.                                                  |
| Business Logic Engineer | [docs/skills/skill-business-logic.md](docs/skills/skill-business-logic.md)       | Domain types, business rules, Result pattern, typed errors, Server Actions. Owns `src/features/*/types/`, `src/features/*/utils/`, and `src/features/*/actions/`. |
| Reviewer                | [docs/skills/skill-reviewer.md](docs/skills/skill-reviewer.md)                   | Linting, formatting, type-checking, build verification, test execution. Runs the quality pipeline and enforces standards.                                         |

---

## Testing Guides

- [Testing Standards](docs/testing/testing-standards.md) — technology-agnostic testing strategy: fixtures/mocks in their own files, black-box and minimal-assertion style, the setup/act/assert/cleanup test case structure. Read this first, for any kind of test, in any stack.
- [Playwright End-to-End Testing](docs/testing/playwright-e2e.md) — the standards above applied to the e2e suite: locate by test ID (never by hard-coded text), the single `TEST_IDS` registry shared by components and tests, the modular Page Object Model, and how the fixture chain and global setup are wired.

---

## Tool Reference

Vendor documentation snapshots for the tools these guidelines build on.

| Tool     | Docs                                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| Supabase | [docs/reference/supabase/](docs/reference/supabase/) — getting started, auth with Next.js, TypeScript type generation |
| Next.js  | `node_modules/next/dist/docs/` — the docs bundled with the installed version (see [AGENTS.md](AGENTS.md))             |

---

## Claude Code Skills

Portable skills under `.claude/skills/`. Each role skill loads its skill doc above and works in the project's own paths.

| Skill                                             | Invoke              | Purpose                                                                                                                            |
| ------------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `frontend-designer`, `business-logic`, `reviewer` | `/<name>`           | Role wrappers: load the matching skill doc, then do the work under its rules                                                       |
| `pr-release-notes`                                | `/pr-release-notes` | Write a PR description split into user-facing and technical changes; ships with a GitHub Actions workflow that runs it on every PR |

---

## How to Use This Documentation

1. **Starting any work?** Read [Coding Standards](docs/coding-standards.md) first.
2. **Building a component?** Read [Frontend Designer](docs/skills/skill-frontend-designer.md).
3. **Adding business logic, types, or Server Actions?** Read [Business Logic Engineer](docs/skills/skill-business-logic.md).
4. **Writing any kind of test?** Read [Testing Standards](docs/testing/testing-standards.md), then [Playwright End-to-End Testing](docs/testing/playwright-e2e.md) for e2e.
5. **Reviewing or finishing work?** Read [Reviewer](docs/skills/skill-reviewer.md) and run the checklist.

---

## Reference Architecture

```
<project-root>
├── src/                        # Next.js application
│   ├── app/                    # App Router (pages, layouts)
│   ├── components/             # Shared reusable components (Frontend Designer)
│   ├── config/                 # Environment validation, constants
│   ├── features/               # Feature modules (Business Logic Engineer)
│   │   └── <feature>/          # One folder per feature
│   ├── lib/                    # Preconfigured libraries (Supabase, animations)
│   ├── types/                  # Shared types (Result, generated database types)
│   └── utils/                  # Shared utilities (cn, etc.)
├── supabase/                   # Supabase project
│   └── migrations/             # Database migrations
├── .claude/skills/             # Claude Code skills (role wrappers, pr-release-notes)
├── CLAUDE.md                   # Project goal and stack
├── DOCS.md                     # This file — documentation index
└── docs/                       # All documentation
    ├── coding-standards.md
    ├── skills/
    ├── testing/
    └── reference/
```

### Data Flow

```
User → Next.js (Server Components) → Supabase Client SDK → Database (RLS enforced)
User → Client Component (interactive) → Supabase Client SDK → Database (RLS enforced)
```
