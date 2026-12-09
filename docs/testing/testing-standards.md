# Testing Standards

This document defines **how we write tests**, independent of language, test
runner, or framework. It applies to unit, integration, and end-to-end tests
alike. Technology-specific guides (e.g. a guide for a particular framework)
implement these standards — they don't replace them. If a technology-specific
guide conflicts with this one, this one wins.

This is a living document. Expect it to be refined as our test suites grow
and we learn what needs to be stricter or looser.

---

## Core Principles

1. **No mock data inline in test files.** All test data — objects, strings,
   numbers, dates, anything used as input or compared against — is declared
   in a dedicated fixtures/mocks file and imported.
2. **Assert as little as possible.** Assert only what proves the behavior
   under test. Prefer shape/type/status over exact values; prefer exact
   values only when the value itself is the point of the test.
3. **Prefer black-box testing.** Test inputs and outputs, not internal
   implementation details, whenever the type of test allows it.
4. **Every test case has four stages** — setup, act, assert, cleanup —
   marked with comments, with cleanup used only when needed.
5. **Short and elegant over exhaustive.** A test suite should be quick to
   read and understand. Testing the minimum that proves correctness beats
   testing everything that's possible to test.
6. **Readability comes first.** A test is read far more often than it is
   written, and often by someone deciding whether to trust it. Its lines
   should read almost like English sentences: what was done, and what is
   expected of what. A reader never has to work a value out in their head to
   follow an assertion. Where readability and brevity pull apart,
   readability wins.
7. **A test receives what it works on; it does not build it.** Rows,
   signed-in callers, page objects and fakes arrive through the test's
   context (see "The Test Context").

---

## Fixtures and Mocks

Test data and fake implementations never live in the test file itself. They
live in their own file(s), imported by the test.

### Fixtures vs. mocks

- **Fixtures** — data: sample entities, payloads, strings, IDs, dates —
  anything a test uses as input or expected output.
- **Mocks** — fake behavior: stand-ins for dependencies (a fake service,
  a fake client, a stubbed function) that the code under test calls.

Neither is the same as a *context fixture* (see "The Test Context"): that is
the support code that puts fixture data and mocks in place for a test and
hands the result to it. Fixtures and mocks are what it uses.

Both rules below apply to each equally: they get their own file(s), and
nothing that qualifies as either is ever declared inline in a test file.

### One file, or several

Start with a single fixtures file and a single mocks file per suite (or per
package, if the suite is small). As a suite grows, split by module or by
type of test (e.g. one fixtures file per feature area) rather than letting
one file become unmanageable. There's no fixed threshold — split when a file
stops being easy to scan.

### Data vs. generator

A fixture entry can be a plain object/constant, or a function that returns
one:

- Use a **plain value** for anything static — a name, an ID, a status, a
  sample payload.
- Use a **function** when the value must be produced at call time — a
  current date/timestamp, a random value, a fresh unique ID, or an object
  that needs per-call overrides (e.g. a factory that returns a base object
  merged with caller-supplied overrides).

Nothing that could reasonably be a shared constant gets typed out by hand in
a test again — if a second test needs "the same string," it imports the same
fixture, it doesn't retype the string.

### Single source of truth — the recurring mistake to avoid

A common failure mode: a hardcoded string is declared once to build the
input, then the *same string is hardcoded again* in the assertion. This
silently defeats the test — if the value drifts, setup and assertion drift
together and the test keeps passing.

```
// Bad — the literal is typed twice; a typo or a rename in one
// place and not the other and the test still tells you nothing
const input = { status: "active" }
...
expect(result.status).toBe("active")

// Good — one declaration, imported everywhere it's needed
const input = { status: fixtures.activeStatus }
...
expect(result.status).toBe(fixtures.activeStatus)
```

If a value is used more than once anywhere in a test (setup or assertion),
it comes from the fixture file, referenced by name, not retyped.

---

## Assertions

### Assert the minimum that proves the behavior

Before writing an assertion, ask: what is the smallest thing I could check
that would fail if — and only if — this behavior is broken? Resist the urge
to assert everything you happen to have access to.

### Prefer shape over value

When the exact value isn't the point of the test, assert its shape or type,
not its content. Example: testing an error path usually needs to prove
*that it failed and how it was categorized* (a status code, an error type,
an error code) — not the human-readable message, which is free to change.

```
// Bad — breaks the moment the message copy changes, and the copy
// change has nothing to do with whether the feature still works
expect(error.message).toBe("Cannot delete an order that has shipped")

// Good — the thing that matters (that it was rejected, and why-category)
// is what's asserted
expect(error.code).toBe(fixtures.errorCodes.invalidState)
```

### When exact values matter, assert them

This isn't a blanket ban on exact-value assertions. When a specific value
*is* the behavior under test — e.g. a flag flips from `false` to `true` as
the direct result of the action being tested — assert that value exactly.
The rule is to be deliberate: assert precisely what's semantically
meaningful to the case, and nothing that's incidental to it.

### An assertion reads as a sentence

An assertion names **what is expected** and **of what**, and a reader can
tell where both sides come from without leaving the line: a named value on
the left, a fixture value on the right.

```
// Bad — the reader has to unpack three levels to learn that this is about
// a description before and after
expect(await database.recordedEntries(orderId, PRODUCT_UPDATED)).toEqual([
  expect.objectContaining({
    meta: expect.objectContaining({
      before: expect.objectContaining({ spec: expect.objectContaining({ description: fixtures.savedDescription }) }),
      after: expect.objectContaining({ spec: expect.objectContaining({ description: fixtures.editedDescription }) }),
    }),
  }),
])

// Good — the digging is done before the assertion; each line is one claim
const changes = await database.readProductSpecChanges(orderId)
const [change] = changes
expect(changes).toHaveLength(1)
expect(change.before.description).toBe(fixtures.savedDescription)
expect(change.after.description).toBe(fixtures.editedDescription)
```

- **Do the digging before the assertion.** Pulling a value out of a stored
  record, a response or a list is not part of the claim. It belongs in a
  read helper in the suite's support code, which returns the shape the test
  talks about (`{ before, after }`, not the raw row). The Assert stage then
  gives the result a name and compares it.
- **Name what the value represents.** `change`, `deductions`,
  `releaseActionId` — a name that says what the thing is in the scenario,
  following the [naming conventions](../coding-standards.md#naming-conventions):
  no abbreviations, no one-letter names, the words the scope needs and no
  more. A value used in an assertion is never an anonymous expression the
  reader has to evaluate.
- **No matcher inside a matcher.** One partial matcher (an "object
  containing", an "any string") is the limit. A second level means the
  value should have been extracted first.
- **Several plain assertions beat one structural one.** Three one-line
  claims about named values are easier to read, and fail more precisely,
  than one matcher over a whole record. This does not loosen "assert the
  minimum": it is the same claims, written apart.
- **Say where an input comes from.** The expected value is a fixture,
  imported by a name that says what it stands for; a value the test worked
  out itself is given a name in Setup, with a comment if the name alone
  does not explain it.

### Never assert inside a loop

An assertion never lives in a loop body — not in a `for`, a `forEach`, a
`map`, or any other iteration. Two things go wrong when it does: the run
stops at the first failing iteration and hides whether the others would have
failed too, and a loop that happens to iterate zero times asserts nothing
while the test still passes.

This rule is about **repeated elements** — the rows of a list, the items of
a collection. It is not a reason to fold the separate fields of one record
into a single matcher; those are written as separate assertions (see "An
assertion reads as a sentence").

Instead, gather what the loop would have checked into one value and make one
assertion against one fixture value. Use the framework's collection matchers
where they exist (a count, an "equals this list/set", an "every item
matches"). Where the framework has no such matcher, collect the values
yourself — an array, a set, a map keyed by the thing you iterated — and
compare the whole structure. The test then reads as one scenario with one
reason to fail, and the failure message shows the complete difference at
once.

```
// Bad — stops at the first mismatch; passes silently if `items` is empty
for (const item of items) {
  expect(item.status).toBe(fixtures.doneStatus)
}

// Good — one assertion, whole picture on failure
expect(items.map(item => item.status)).toEqual(fixtures.allDoneStatuses)
```

### Never register a test inside a loop

The same goes for the test object itself: no `test(...)`, `describe(...)`
or `test.use(...)` inside a `for`, a `forEach`, a `map` or any other
iteration, even when the cases would be generated from a fixture table.
Each case is written out in full, with its own name and its own block.
Generated cases hide what is actually being run behind the table, make a
single case impossible to find, read or run on its own, and a change to
the table silently adds or removes tests. Three similar cases written out
three times are the intended cost.

---

## Black-Box Testing

Wherever the kind of test allows it, test through the public
interface — inputs in, outputs out — not internal state or private
implementation details. Don't assert that a specific internal helper was
called a specific way unless that call *is* an externally-observed contract
(e.g. it's the mechanism by which a side effect the test cares about
happens). Internals are free to be refactored; a black-box test doesn't
notice and doesn't need to change.

This is a guideline, not an absolute — some test types (e.g. testing that a
dependency was invoked with the right arguments, where that call is the
entire observable effect) legitimately need to look at an interaction rather
than a return value. Use judgment, but default to the outside view.

---

## The Test Context

**A test receives what it works on; it does not build it.** Every row,
signed-in caller, page object and handle a test needs arrives through the
test's context, from a named *context fixture*: the test lists what it
wants (`({ order, invoiceRun })`) and uses it. The fixture inserts or builds
the thing before the test and removes it afterwards, whether the test
passed or not. A test body never inserts rows, constructs a page object,
signs a caller in or wires a fake itself.

- **A `describe` block carries one precondition, stated once.** When the
  tests in a block need the thing in a particular state, the block sets the
  fixture's option (`{ orderRow: SHIPPED_ORDER }`, or `test.use(...)` where
  the runner has it) and every test in it receives it that way. The state
  an option names is data, so it comes from a fixtures file. A block exists
  to carry a precondition; it never just groups.
- **Fixtures build on each other.** A fixture may take other fixtures
  (`order` takes `customer`), so a test names only the outermost thing it
  needs. Each fixture is declared once, at the lowest layer that can
  provide it.
- **Fixtures prepare data, not the scenario.** They insert, build and
  remove; they never perform a step of what is being tested, and they never
  assert.
- **What stays in the test** is what a reader needs to see to understand
  the scenario: in Setup, at most getting to the subject; in Act, the
  action under test; in Assert, the reads and the assertions. A test whose
  data all comes from its context usually has no Setup stage at all.

The result is a test that is short and whose Setup rarely needs reading:
the `describe` names the precondition, the context names the subject, and
the body is the action and its consequence.

How a stack implements the context is in its own guide: Playwright's
fixtures (`test.extend`) do it natively (see
[Playwright End-to-End Testing](playwright-e2e.md)); a runner without them
emulates the same contract in its support code (see
[Backend Integration Testing](backend-integration-testing.md) and the
[Test Context for Jest](test-context-for-jest.md) reference
implementation). The rules above hold either way.

---

## Test Case Structure

Every test case is written in four stages, each marked with a comment, in
this order:

1. **Setup** — whatever the test still needs that its context does not
   give it: usually nothing (see "The Test Context"), sometimes an input
   built from a fixtures file. Values come from the fixtures/mocks files,
   not inline literals. Nothing in this stage exercises the behavior under
   test.
   In a UI test, **getting to the subject of the test is setup too**:
   opening the record, selecting the row, showing a hidden list entry.
   Those steps go here, and they go through a page-object navigation
   method (`ordersPage.openProduct(product)`), so the same path is written
   once and a failure on the way is reported as setup, not as the behaviour
   under test. Never in a fixture — a fixture prepares data only.
   A test without a UI has no screen to get to; its subject arrives from
   the context ready to act on.
2. **Act** — perform the action being tested: the clicks and inputs that
   *are* the scope of the test, written **inline**, locator by locator.
   Nothing here hides behind a helper method: a reader of the test must
   see exactly what was done. In a unit test it is the call to the function
   under test. In a test that drives a service from outside (an API, a
   scheduled job, a function), it is the call the real caller makes, made
   through a *handle* that stands for that caller and arrives from the
   context (`invoiceRun.run()` makes the request the scheduler makes). A
   handle maps one call to one request, with its arguments visible at the
   call site, and adds nothing of its own. No assertions here.
3. **Assert** — check the outcome. Keep this to the minimal set of
   assertions that proves the behavior (see above). Reading a result and
   giving it a name is part of this stage (`const [change] = changes`), so
   the assertions that follow read plainly. No further actions here — if an
   assertion needs another action first, that action belongs in the Act
   stage.
4. **Cleanup** — undo anything the test created or changed that would
   otherwise leak into other tests (e.g. a record written to a shared
   store). Most test cases don't need this stage — recognize when a test
   does (anything with a side effect outside the test's own scope) and
   include it only then.

```
it("<ID> <action> <consequence>", () => {
  // Setup
  ...

  // Act
  ...

  // Assert
  ...

  // Cleanup
  ...
})
```

### Naming — an action and its consequence

A test case's name states **what is done** and **what that causes**, as one
sentence: `<action> <consequence>`. The action is the Act stage in words;
the consequence is what the Assert stage checks. Read together with the
`describe` block it sits in, the name should tell a reader what would have
to break for the test to fail — before they read a line of its body.

```
// Bad — names the action only; what is being checked?
it("adds a product to the active order")

// Bad — names the feature only; neither the action nor the outcome
it("order deadline")

// Good — the action, and the outcome the assertions prove
it("adding a product to an order lists it in the order's product list")
it("picking a date in the deadline calendar sets it as the order deadline")
```

Rules of thumb:

- Lead with the action as a gerund ("adding", "signing in", "selecting"),
  then the consequence as a plain verb phrase ("lists it", "shows the
  user", "opens its details").
- The consequence names the observable result, not the mechanism: "lists
  it in the product list", not "calls the save mutation".
- A test with no action of its own — it only looks at a state the setup
  produced and has no Act stage — names the state and the consequence
  instead: "the product is held in setup with the release blocked".
- One consequence per name. If the name needs an "and" between two
  unrelated outcomes, the case is covering two scenarios (see "Test Suite
  Shape").
- When a precondition matters to the scenario, it goes in the `describe`
  block name ("signed out", "as ADMIN"), not in the test name.

### Every test has an ID

Every test case carries an ID as the first word of its title:
`<AREA>-<FEATURE>-<NNN>`, e.g. `ORD-STA-012 starting processing a quote moves
the order to in progress`. The ID is for tracking — in a report, in the issue
tracker, in `--grep` — and is not part of the sentence the naming rules above
describe.

- The prefix (`<AREA>-<FEATURE>`) belongs to the spec file. A new spec file
  takes a new prefix.
- The number counts up per prefix and is **never reused**, even when the test
  it named is gone. A test whose title is reworded keeps its ID.

**The test plan follows the suite.** Every ID has a row in the project's test
plan. A change that adds a test adds its row; one that rewords a title updates
the row; one that removes a test marks its row retired, with the reason, and
never deletes it. The plan is updated in the same piece of work as the specs,
not afterwards. Changes that touch no ID, title or status (support code, a
renamed fixture) leave the plan alone. When the plan cannot be reached, say so
and list the rows still owed; never skip the sync silently. Where the plan
lives, and its fields, is set per project.

**Fixtures prepare data, not state in the interface.** A fixture inserts,
generates or removes data; it never drives the UI to a place. A fixture that
navigated would assume every step on the way works, and two such fixtures in
one test would fight over what is on screen. The one exception is the
prerequisite *every* test shares and performs identically — typically
being signed in — which lives in one fixture. The test that covers that
prerequisite itself (the login test) spells the steps out instead of using
the fixture.

**A stage with no code does not exist.** Omit its comment entirely — don't
leave a comment with an empty line below it as a placeholder. This applies
to every stage, not just Cleanup: a test whose data all comes from fixtures
has no Setup stage, and a test that only observes a state a fixture already
produced has no Act stage. If it helps the reader, mention what the fixture
did in the comment of a stage that does exist.

---

## Test Suite Shape

The goal is a suite that's fast to read and easy to trust, not one that
maximizes assertion count or case count.

- Prefer a small number of well-chosen cases over exhaustively enumerating
  every input combination.
- Each test case should read as one clear scenario with one clear reason to
  fail. If a case is asserting several unrelated things, it's probably
  covering more than one scenario and should be split — or trimmed.
- If two test cases only differ by a value that doesn't change the code
  path being exercised, that's a sign one of them isn't adding coverage.
- A long, sprawling test file is itself a problem to fix, not a sign of
  thoroughness — split it, or cut cases that aren't pulling weight.

---

## Anti-Patterns

| Anti-pattern | Why | Instead |
|---|---|---|
| Declaring mock/fixture data inline in a test file | Duplicates data, invisible to other tests that need the same value, breaks silently when it drifts | Declare it once in the fixtures/mocks file and import it |
| Hardcoding the same literal in both setup and assertion | The assertion can silently stop testing anything if the two drift apart | Reference the same fixture constant in both places |
| Asserting an exact error message | Brittle — breaks on copy changes unrelated to behavior | Assert a status/code/category |
| An assertion inside a loop body | Stops at the first failing iteration and hides the rest; zero iterations pass silently | Collect the values and make one assertion against the whole collection |
| A `test` / `describe` registered inside a loop | Hides which cases exist behind a table; a case cannot be found or run on its own | Write each case out in full |
| Asserting every field of a result with exact values | Over-specified, couples the test to incidental detail | Assert only the fields that are semantically meaningful to the case |
| A matcher nested inside a matcher, or an assertion on an expression the reader has to evaluate | The claim is buried; nobody can tell at a glance what is expected of what | Extract with a read helper, name the value, compare it in a plain one-line assertion |
| Testing internal implementation details | Breaks on refactors that don't change behavior | Test the public input/output contract |
| One test case asserting many unrelated behaviors | Failure doesn't say what broke; hard to read | Split into focused cases, one reason to fail each |
| A test name that states only the action, or only the feature | The report can't say what broke without reading the body | Name the action and its consequence: `<doing X> <causes Y>` |
| Skipping cleanup for a test with an external side effect | Leaks state into other tests, causes flaky failures | Add a Cleanup stage that undoes it |
| A stage comment with no code under it (an empty Setup, Act or Cleanup) | Noise, makes the suite harder to scan | Omit the stage entirely when it has nothing in it |
| Inserting rows, signing in, building a page object or wiring a fake in a test body | Every test re-assembles its world; the scenario drowns in preparation, and the same steps drift apart across tests | A context fixture provides it; the test names it in its context |
| The same precondition set up again in every test of a block | Repetition, and the block's reason to exist is hidden | Set the fixture's option once on the `describe` block |
| The same request written out by hand in every test (URL, headers, token) | Noise in the Act stage; a change to the call touches every test | A handle from the context that makes that one request |
| A test without an ID, or an ID reused after its test was removed | The test cannot be tracked in reports or the test plan; an old reference now points at a different test | `<AREA>-<FEATURE>-<NNN>` first in the title, numbers never reused |
