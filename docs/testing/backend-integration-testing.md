# Backend Integration Testing

How we write a backend's integration specs: the specs that start the real
app against a real local database and call it the way its callers do. This
guide implements the [Testing Standards](testing-standards.md) for that
suite, above all [The Test Context](testing-standards.md#the-test-context);
those rules win if the two ever disagree.

The examples are TypeScript and Jest against a NestJS API, with an
orders/invoices domain: customers place orders, and a scheduled *invoice
run* sends each shipped order's invoice to an outside billing system.
Substitute the project's own entities, runner and callers. The context
mechanism itself is in [Test Context for Jest](test-context-for-jest.md).

---

## What Is Real and What Is Faked

| Part | In the suite |
|---|---|
| The app: its modules, guards, validation, routes, background work | Real. Started once per spec file, the way production starts it, with test settings. |
| The database | Real, and local: a database the developer starts (a container, a local server). The harness refuses any connection string that is not on localhost, so a mis-set variable can never point the suite at a shared database. |
| The identity provider | Faked at its HTTP boundary: a token is valid when a context fixture signed someone in with it. Guards, scopes and the app's own token checks still run. |
| Outside systems (a billing system, the email sender, an SMS sender) | Faked as the services that call them. What each one does (accepts, rejects, cannot be reached) is an option of the context. |

How the app is started and which settings it gets lives in one support file
(`support/integration-app.ts`). Specs never import it: the suite's context
file starts the app for them.

The integration suite runs under its own command (e.g. `npm run test:db`),
because it needs the local database. Under the plain unit-test command its
tests are registered as skipped, not failed.

---

## The Context

Jest has no fixtures or test context of its own, so the suite emulates
Playwright's with `defineTestContext` ([Test Context for Jest](test-context-for-jest.md)),
and `integrationTest` (in `support/integration-test.ts`) is the integration
suite's context built with it. A spec does not call Jest's `it`. It creates
its `test` function from `integrationTest`, once per `describe` block, with
the options that block needs, and every test receives its context as the
first argument:

```ts
describe('a shipped order whose invoice is waiting, and billing accepts it', () => {
  const test = integrationTest({
    orderRow: SHIPPED_ORDER,
    invoiceRows: [OPEN_INVOICE],
    billing: BILLING_ACCEPTS,
  });

  test('INV-RUN-004 running the invoices once billing is back sends the waiting invoice', async ({ invoiceRun, order, sentToBilling }) => {
    // Act — one run, as the scheduler makes it.
    await invoiceRun.run();

    // Assert
    const statuses = sentToBilling.statusesFor(order);
    expect(statuses).toEqual([INVOICED_STATUS]);
  });
});
```

What the context does for each test:

- **Before the test** it builds the fixtures the test names in its argument
  list (read from the function's parameters, as Playwright does), the
  fixtures those name in turn, and every fixture whose option the block
  sets: a block that sets `invoiceRows` has those invoices for each of its
  tests, named or not.
- **After the test**, passed or failed, it waits for the app's background
  work and then lets each fixture clean up, the last one built first.
- **A test that names something the context does not provide** fails at
  registration, not halfway through a run.

A fixture names what it needs, hands its value to `use`, and whatever
follows `use` is its cleanup:

```ts
order: async ({ db, customer, orderRow }, use) => {
  await use(await db.insertOrder(customer.id, orderRow));
},
```

The options a block passes are data, so their values come from the fixtures
files (`test/fixtures/`). A `describe` exists only to carry them.

### Rows, options and handles

Everything a test can name falls into one of three kinds. All of them are
declared once, in the suite's context file, with a doc comment each on the
context type (`IntegrationContext`), so the type is the list of what a test
can use.

**Rows** are inserted before the test and deleted after it:

| Name | What the test gets | Built from |
|---|---|---|
| `customer` | A customer with a signed-up user | — |
| `user` | That customer's user | `customer` |
| `order` | An order of `customer`, as `orderRow` describes it | `customer`, `orderRow` |
| `invoices` | The invoices about `order` that `invoiceRows` lists, oldest first | `order`, `invoiceRows` |
| `db` | The test database itself: `read…` and `count…` for the Assert stage, `make…` when a test is about time passing | — |

**Options** are set once per `describe`, with a default for every one:

| Option | Default | Other values |
|---|---|---|
| `orderRow` | `PLACED_ORDER`: the customer placed it, nobody has shipped it | `SHIPPED_ORDER` |
| `invoiceRows` | none | `OPEN_INVOICE`, `OVERDUE_INVOICE` (recorded 25 hours ago), `CLAIMED_INVOICE`, … |
| `billing` | `BILLING_UNREACHABLE` | `BILLING_ACCEPTS`, `BILLING_REJECTS` |

A default is the state most tests need, and the one whose worst case is
safest: an outside system that cannot be reached, so a test that forgets
to set it can never pass by talking to a real one.

**Handles** are the callers the Act stage speaks as, and what the fakes
were sent. A caller makes one request per call, with its own token, and
adds nothing else.

| Handle | Stands for | Calls |
|---|---|---|
| `asUser` | The web app, signed in as `user` | `asUser.post(SHIP_ORDER, { orderId })`; `asUser.token` |
| `asPartner` | Another system calling the API with its machine token | `asPartner.post(...)`; `asPartner.token` |
| `invoiceRun` | The scheduler that triggers the invoice run | `invoiceRun.run()`; `runWith(token)` and `runWithoutToken()` for the caller check |
| `sentToBilling` | What the fake billing system was sent | `statusesFor(order)`, `idempotencyKeysFor(order)` |
| `sentEmails` | What the fake email sender was asked to send | `alertsAbout(order)` |
| `backgroundWork` | Work the app started without waiting for it | `await backgroundWork.settled()` at the end of Act, when the assertions depend on it |

Route constants such as `SHIP_ORDER` are fixtures; URLs, headers and tokens
live in the handle. A new spec that needs something the context does not
offer adds a fixture, an option value or a handle method to the context
file, never an `insert…` or a hand-written request in the test.

---

## The Test Database

Specs reach the database through one class, `TestDatabase`
(`support/test-database.ts`), handed to tests as `db`. Nothing else in the
suite queries the database: not a spec, not a fixture, not a read helper.
It writes rows directly, without going through the app, so a test's
preconditions do not depend on the code under test.

Its methods are named for what they do, and the prefix says which stage may
use them:

| Prefix | Does | Used in |
|---|---|---|
| `insert…` | Puts rows in place: `insertCustomer()`, `insertOrder(customerId, row)`, `insertInvoice(orderId, row)` | Context fixtures (Setup). Never in a test body. |
| `mark…`, `make…`, `backdate…` | Changes rows that are already there: `markInvoicesClaimed(orderId)`, `makeInvoicesDue(orderId)`, `backdateInvoices(orderId, hours)` | A test's Setup, only when the scenario is about time passing or a state the app reaches over time, with the reason in the Setup comment |
| `read…`, `count…` | Reads rows back, in the shape the test talks about: `readOrder(id)`, `readInvoices(orderId)`, `countOrdersOf(customerId)` | Assert |
| `track…` | Registers a row the **app** created during the test (`trackCustomer(reference)`), so cleanup deletes it | A fixture or the Act stage of a test that creates something through the app |
| `delete…` | Removes what a fixture inserted, with everything under it: `deleteCustomerWithEverything(customer)` | Fixture cleanup |

No method, row or option is called a *seed*: nothing here is a database
seed. Rows are named for what they are (`orderRow`, `SHIPPED_ORDER`).

`TestDatabase` is the test suite's own data-access layer, so it is the one
place in the test code that uses the ORM or SDK client (see "Data Access"
in the [Coding Standards](../coding-standards.md#data-access)). A change of
database provider rewrites the app's data-access layer and this class,
nothing else.

### Cleanup is per test

Every test leaves the database as it found it:

- Each row fixture deletes what it inserted, after `use`. The outermost row
  (the customer) deletes itself with everything under it, so a test that
  added children through the app leaves nothing behind.
- Rows the app itself created during the test (an order placed through the
  API, a customer created by a sign-up) are tracked with `track…` and
  deleted in the same cleanup.
- Cleanup runs after the app's background work has settled, so nothing
  writes after the rows are gone.

No test depends on rows another test left, and no suite needs a
`beforeAll` that wipes tables.

---

## Rules

- **No row is inserted in a test body.** If a test needs a row the context
  does not offer, add a fixture or an option value.
- **No request is written out by hand.** URLs, headers and tokens live in
  the handles.
- **No shared state between tests.** No `let` assigned in a `beforeAll` or
  `beforeEach` and read by the tests; the test names what it depends on.
- **`db` in a test body is for Assert and for time.** Reads name what they
  compare (`const [invoice] = await db.readInvoices(order.id)`); `make…`,
  `mark…` and `backdate…` appear in Setup only when the scenario is about
  time passing, and the Setup comment says why.
- **Stage comments say what the stage does**, after a dash:
  `// Act — two runs at once, as two scheduler instances would make them.`
- **Wait for background work only when asserting on it.**
  `backgroundWork.settled()` goes at the end of Act, only in tests whose
  assertions depend on work the app did not wait for. The context waits
  before cleanup anyway; the explicit call says which tests depend on it.
- **One spec file per subject, under `test/integration/`.**
  `invoices.spec.ts`, `orders.spec.ts`, `sign-up.spec.ts`. A subject is what
  the tests are about, never the transport the request arrives by. A router
  or controller is a subject: an RPC router's specs go in
  `test/integration/<transport>/<router>.spec.ts` (`trpc/orders.spec.ts`),
  one file per router, never one file holding every procedure. A file is
  split when it covers two subjects, never for its number of tests.

### Where the files live

```
src/test/
├── integration/                  one spec per subject
│   ├── invoices.spec.ts
│   └── orders.spec.ts
├── fixtures/                     rows, option values, route constants, expected values
├── mocks/                        the fake outside systems and identity provider
└── support/
    ├── test-context.ts           defineTestContext (Test Context for Jest)
    ├── integration-test.ts       the integration context: rows, options, handles
    ├── integration-app.ts        starts the app with test settings and fakes
    ├── test-database.ts          TestDatabase: insert… / mark… / read… / track…
    └── <subject>.reads.ts        read helpers over what the fakes were sent
```

---

## Putting It Together

From `test/integration/invoices.spec.ts`:

```ts
describe('a shipped order whose invoice billing rejects', () => {
  const test = integrationTest({
    orderRow: SHIPPED_ORDER,
    invoiceRows: [OPEN_INVOICE],
    billing: BILLING_REJECTS,
  });

  test('INV-RUN-007 an invoice billing rejects stays pending', async ({ invoiceRun, order, db }) => {
    // Act
    await invoiceRun.run();

    // Assert
    const [invoice] = await db.readInvoices(order.id);
    expect(invoice.status).toBe(PENDING);
  });

  test('INV-RUN-012 retrying an invoice repeats its idempotency key', async ({ invoiceRun, order, sentToBilling, db }) => {
    // Setup — a first run fails, then the wait before the next attempt passes.
    await invoiceRun.run();
    await db.makeInvoicesDue(order.id);

    // Act
    await invoiceRun.run();

    // Assert
    const [first, retry] = sentToBilling.idempotencyKeysFor(order);
    expect(first).toEqual(expect.any(String));
    expect(retry).toBe(first);
  });
});
```

Neither test inserts a row, signs anyone in or builds a request. The
`describe` names the precondition, the context names the subject, and the
body is the action and its consequence. The one Setup stage holds what the
scenario is about (an earlier failure, and time passing), not data.

For comparison, the shape this replaces, where every test assembles its own
world:

```ts
it('INV-RUN-007 an invoice billing rejects stays pending', async () => {
  // Setup
  const { order } = await api.db.insertShippedOrderWithInvoice(customerId);
  billingRejects(api.fakes.billing.sendInvoice);

  // Act
  await api.http().post(INVOICE_RUN_PATH).set('Authorization', `Bearer ${schedulerToken}`);
  // ...
});
```

---

## Anti-Patterns

| Anti-pattern | Why | Instead |
|---|---|---|
| `db.insert…` in a test body | The scenario drowns in preparation; the same rows are built differently in every test | A context fixture, with an option for the state |
| `billingAccepts(...)` / `mockRejectedValue(...)` in a test body | The outside system's behaviour is a precondition, hidden among steps | The `billing` option on the `describe` |
| `api.http().post(PATH).set('Authorization', ...)` in a test | Repeats the caller's wiring in every Act stage | `invoiceRun.run()`, `asUser.post(...)` |
| A spec or fixture that queries the database with the ORM client | Two ways to reach the data; a provider change touches every spec | A `read…` / `insert…` method on `TestDatabase` |
| A test-database method named for where it is used (`seedOrders`, `setupInvoiceTest`) | Says nothing about what it does; hides which stage may call it | `insert…`, `mark…`, `make…`, `backdate…`, `read…`, `count…` |
| A `beforeAll` that signs in and keeps a token in a `let` | Shared mutable state between tests; the test does not say what it depends on | `user` / `asUser` from the context |
| A `beforeAll` / `afterAll` that wipes tables | Hides which test left what; breaks parallel runs | Each fixture removes what it inserted; `track…` for rows the app created |
| Awaiting background work in every test | Hides which tests depend on it | `backgroundWork.settled()` only where the assertions need it |
| A spec beside the source, or one file per transport (`rest.integration.spec.ts`, `rpc.integration.spec.ts`) | Grouped by how the request arrives, not by what it is about | `test/integration/<subject>.spec.ts` |
| A harness that accepts any database URL | One mis-set variable runs destructive cleanup against a shared database | Refuse anything that is not on localhost |
