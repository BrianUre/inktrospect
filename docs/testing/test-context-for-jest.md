# Test Context for Jest — Reference Implementation

Jest has no fixtures of its own. This file is a copyable implementation of
[The Test Context](testing-standards.md#the-test-context) for Jest (or any
runner with a global `it`): Playwright-style fixtures, with the fixture names
read from the test function's destructured parameters, options set once per
`describe`, and every fixture cleaned up after the test, the last one built
first.

Copy the code below into `src/test/support/test-context.ts` and build each
suite's context on top of it: `support/integration-test.ts` for the
integration suite (see [Backend Integration Testing](backend-integration-testing.md)),
`support/unit/<subject>.test-context.ts` for a unit subject (see
[Backend Unit Testing](backend-unit-testing.md)). The file has no
dependencies beyond Jest's globals.

---

## What It Gives a Suite

```ts
// support/integration-test.ts: declared once per suite
export const integrationTest = defineTestContext<IntegrationContext, 'orderRow' | 'billing'>({
  options: { orderRow: PLACED_ORDER, billing: BILLING_UNREACHABLE },
  alwaysBuilt: ['outsideSystems'],
  fixtures: {
    customer: async ({ db }, use) => {
      const customer = await db.insertCustomer();
      await use(customer);
      await db.deleteCustomerWithEverything(customer);
    },
    order: async ({ db, customer, orderRow }, use) => {
      await use(await db.insertOrder(customer.id, orderRow));
    },
    // ...
  },
});

// integration/invoices.spec.ts: one `test` per describe, with that block's options
describe('a shipped order the billing system rejects', () => {
  const test = integrationTest({ orderRow: SHIPPED_ORDER, billing: BILLING_REJECTS });

  test('INV-RUN-003 an invoice the billing system rejects stays pending', async ({ invoiceRun, order, db }) => {
    // Act
    await invoiceRun.run();

    // Assert
    const [invoice] = await db.readInvoices(order.id);
    expect(invoice.status).toBe(PENDING);
  });
});
```

| Field | What it does |
|---|---|
| `options` | The options and their defaults. A `describe` overrides them when it creates its `test`. A fixture names an option like any other fixture. |
| `fixtures` | How every value that is not an option is built. A fixture names what it needs, hands its value to `use`, and whatever follows `use` is its cleanup. |
| `builtWhenSet` | Fixtures built for every test of a block that sets the given option, named or not: a block that says which invoices exist has them for each of its tests. |
| `alwaysBuilt` | Fixtures built for every test, named or not, e.g. the fake outside systems put in the state the options describe, or a spy that makes sure nothing reaches a real sender. |
| `register` | How a test is registered. Defaults to `it`; a suite that only runs under its own command passes `it.skip` otherwise. |
| `beforeCleanup` | Runs after the body and before any fixture cleans up, e.g. to let the app's background work finish so nothing writes after the rows are gone. |

## Constraints

These come from reading names out of the function source, the same way
Playwright does:

- **Destructure in the signature.** A test body or fixture names what it
  needs as `({ order, db }, use) =>`. A body written as `(context) =>`
  receives nothing it did not name. A fixture that needs nothing takes `_`.
- **Plain names only.** No nested destructuring, renames or defaults in that
  parameter.
- **Keep destructuring in the compiled output.** The TypeScript target must
  be ES2015 or later (anything current is); an ES5 target rewrites the
  parameter and the names disappear.
- **A name the context does not provide fails at registration**, with the
  test's title and the unknown names, not halfway through a run.
- **Option values are shared by the tests of a block.** They are data from a
  fixtures file and are never mutated; a fixture that needs a fresh object
  builds one from the option.

---

## The Code

```ts
/**
 * The test context: Playwright-style fixtures for Jest, which has none of its own
 * (docs/testing/testing-standards.md, "The Test Context").
 *
 * A context is declared once per suite with `defineTestContext`. A spec then creates its `test`
 * function from it, with the options its `describe` block needs, and every test receives what it
 * names in its argument list:
 *
 *   const test = integrationTest({ billing: BILLING_REJECTS });
 *   test('INV-RUN-003 …', async ({ order, invoiceRun }) => { … });
 *
 * A fixture is a function that receives the fixtures it names and hands its value to `use`;
 * whatever it does after `use` returns is its cleanup, run after the test whether it passed or
 * failed:
 *
 *   order: async ({ db, customer, orderRow }, use) => {
 *     await use(await db.insertOrder(customer.id, orderRow));
 *   },
 *
 * Options are values in the same context, with a default, so a fixture names them like any
 * other fixture.
 */

/** A fixture: builds one value of the context from the values it names, and cleans up after. */
export type Fixture<Context, Value> = (
  context: Context,
  use: (value: Value) => Promise<void>,
) => Promise<void>;

/** Everything a test context declares. */
export type TestContextDefinition<Context, OptionName extends keyof Context> = {
  /** How each value that is not an option is built. */
  fixtures: {
    [Name in Exclude<keyof Context, OptionName>]: Fixture<
      Context,
      Context[Name]
    >;
  };
  /** The options and their defaults. A `describe` block overrides them when it creates `test`. */
  options: Pick<Context, OptionName>;
  /**
   * Fixtures built for every test of a block that sets this option, whether the test names them
   * or not: a block that says which invoices exist has them for each of its tests.
   */
  builtWhenSet?: Partial<
    Record<OptionName, Exclude<keyof Context, OptionName>>
  >;
  /** Fixtures built for every test, named or not (e.g. the behaviour of the outside systems). */
  alwaysBuilt?: Exclude<keyof Context, OptionName>[];
  /** Registers a test with Jest. Defaults to `it`; a suite that is switched off passes `it.skip`. */
  register?: (name: string, body: () => Promise<void>) => void;
  /** Runs after the test's body and before any fixture cleans up (e.g. to let background work finish). */
  beforeCleanup?: () => Promise<void>;
};

/** A test whose body receives the context. */
export type ContextTest<Context> = (
  name: string,
  body: (context: Context) => Promise<void>,
) => void;

/**
 * Declares a test context: its fixtures, its options and their defaults. Called once per suite,
 * by the suite's context file (`support/integration-test.ts`, `support/unit/<subject>.test-context.ts`).
 *
 * @param definition The context's fixtures, options and hooks.
 * @returns The function a spec calls once per `describe` block, with that block's options, to get
 *   its `test`.
 */
export function defineTestContext<Context, OptionName extends keyof Context>(
  definition: TestContextDefinition<Context, OptionName>,
): (options?: Partial<Pick<Context, OptionName>>) => ContextTest<Context> {
  const register = definition.register ?? it;
  const fixtureNames = Object.keys(definition.fixtures);
  const optionNames = Object.keys(definition.options);

  return (options = {}) => {
    const values = { ...definition.options, ...options } as Record<
      string,
      unknown
    >;
    const setOptions = Object.keys(options) as OptionName[];
    const builtForBlock = [
      ...(definition.alwaysBuilt ?? []),
      ...setOptions.flatMap(
        (option) => definition.builtWhenSet?.[option] ?? [],
      ),
    ].map(String);

    return (name, body) => {
      const named = namesIn(body);
      const unknown = named.filter(
        (fixture) =>
          !fixtureNames.includes(fixture) && !optionNames.includes(fixture),
      );
      if (unknown.length > 0) {
        throw new Error(
          `"${name}" names ${unknown.join(', ')}, which the test context does not provide`,
        );
      }

      register(name, async () => {
        const run = new FixtureRun(
          definition.fixtures as Record<string, Fixture<unknown, unknown>>,
          values,
        );
        try {
          const context = await run.build([...builtForBlock, ...named]);
          await body(context as Context);
          await definition.beforeCleanup?.();
        } finally {
          await run.cleanUp();
        }
      });
    };
  };
}

/** The fixtures of one test: built on demand, each once, and cleaned up in reverse order. */
class FixtureRun {
  private readonly built = new Map<string, Promise<unknown>>();
  private readonly cleanups: (() => Promise<void>)[] = [];

  /**
   * Called by the body `defineTestContext` registers, once per test.
   *
   * @param fixtures How each value is built.
   * @param options The option values for this test, already merged with the defaults.
   */
  constructor(
    private readonly fixtures: Record<string, Fixture<unknown, unknown>>,
    private readonly options: Record<string, unknown>,
  ) {}

  /**
   * Builds the named values and everything they depend on. Called once per test, before its body.
   *
   * @param names The fixtures and options the test needs.
   * @returns The context the test receives: every value built for this test.
   */
  async build(names: string[]): Promise<Record<string, unknown>> {
    const context: Record<string, unknown> = {};
    for (const name of new Set(names)) {
      context[name] = await this.value(name);
    }
    for (const name of this.built.keys()) {
      context[name] = await this.built.get(name);
    }
    return context;
  }

  /**
   * Runs every fixture's cleanup, the last one built first. Called once per test, after its body,
   * whether it passed or failed. A cleanup that fails does not stop the others; the first failure
   * is rethrown once all have run.
   *
   * @throws The first cleanup failure, after every cleanup has run.
   */
  async cleanUp(): Promise<void> {
    const failures: unknown[] = [];
    for (const cleanup of this.cleanups.reverse()) {
      try {
        await cleanup();
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length > 0) {
      throw failures[0];
    }
  }

  /**
   * One value of the context: an option, or a fixture built after the values it names. Called by
   * `build` for each name the test needs, and by `start` for each name a fixture needs.
   *
   * @param name The fixture or option.
   * @returns The value, built at most once per test.
   */
  private value(name: string): Promise<unknown> {
    if (name in this.options) {
      return Promise.resolve(this.options[name]);
    }
    const existing = this.built.get(name);
    if (existing) {
      return existing;
    }
    const building = this.start(name);
    this.built.set(name, building);
    return building;
  }

  /**
   * Starts one fixture: builds what it names, calls it, and waits for the value it hands to
   * `use`. The fixture stays suspended in `use` until `cleanUp` releases it. Called by `value`
   * the first time a fixture is needed in a test.
   *
   * @param name The fixture to start.
   * @returns Its value.
   * @throws If the fixture fails before handing over a value.
   */
  private async start(name: string): Promise<unknown> {
    const fixture = this.fixtures[name];
    const dependencies: Record<string, unknown> = {};
    for (const dependency of namesIn(fixture)) {
      dependencies[dependency] = await this.value(dependency);
    }

    return new Promise<unknown>((resolve, reject) => {
      let release: () => void = () => undefined;
      const released = new Promise<void>((done) => {
        release = done;
      });
      let handedOver = false;
      const finished = fixture(dependencies, async (value) => {
        handedOver = true;
        resolve(value);
        await released;
      }).catch((error: unknown) => {
        if (!handedOver) {
          reject(error);
          return;
        }
        throw error;
      });
      this.cleanups.push(async () => {
        release();
        await finished;
      });
    });
  }
}

/**
 * The names a function destructures from its first parameter, read from its source the way
 * Playwright reads fixture names: `async ({ order, db }, use) => …` gives `['order', 'db']`.
 * Only plain names are supported, no nesting or defaults. Called when a test is registered (to
 * check what it names) and by `FixtureRun.start` (to find what a fixture needs).
 *
 * @param fn A fixture or a test body.
 * @returns The destructured names, or none when the first parameter is not destructured.
 */
export function namesIn(fn: (...args: never[]) => unknown): string[] {
  const source = fn.toString();
  const parameters = source.indexOf('(');
  const opening = source.indexOf('{', parameters);
  const closingParameters = source.indexOf(')', parameters);
  if (opening === -1 || opening > closingParameters) {
    return [];
  }
  const closing = source.indexOf('}', opening);
  return source
    .slice(opening + 1, closing)
    .split(',')
    .map((entry) => entry.split(':')[0].trim())
    .filter((entry) => entry.length > 0);
}
```

The code keeps the quote style of the project it came from (single quotes,
per its formatter config). Run the target project's formatter on this one
file after copying it.
