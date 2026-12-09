# Backend Unit Testing Guide

This document defines the required conventions for unit tests in NestJS backends. Unit tests cover controllers and services in isolation — all dependencies are mocked.

It implements the [Testing Standards](testing-standards.md), which win wherever the two disagree: fixtures and mocks in their own files, the Setup / Act / Assert / Cleanup stages, [The Test Context](testing-standards.md#the-test-context), and test titles that carry an ID and read as an action and its consequence.

---

## What to Test

Every controller endpoint must have tests covering:

1. **Happy path** — valid input, authenticated, correct response shape
2. **Auth failure** — guard rejects the request → `401 Unauthorized`
3. **Bad request** — invalid or missing inputs → `400 Bad Request`

Testing all three is the minimum bar. Do not test things the framework guarantees (e.g., that NestJS wires up routing correctly).

---

## Assertion Style: Black-Box, Schema-First

Assert **status codes and response shapes**, not specific values.

```typescript
// Bad — asserts a specific string, breaks on any data change
expect(response.data.message).toBe("User banned successfully");

// Good — asserts the shape and type
expect(response.status).toBe(200);
expect(response.data).toMatchObject({
  id: expect.any(String),
  is_banned: expect.any(Boolean),
  provider_uid: expect.any(String),
});
```

**Rules:**
- Never assert on error message strings — assert on status codes only
- Use `expect.any(Type)` for fields where the exact value is not under test
- Use `expect.objectContaining({...})` or `toMatchObject({...})` to assert shape without exhaustively listing every field
- When a specific value *is* semantically meaningful (e.g., `is_banned: true` after a ban action), assert it

---

## File Structure

Tests live in central folders under `src/test/`, not beside the source, and each folder holds one kind of file (see [Testing](../coding-standards.md#testing) in the Coding Standards). The spec owns test logic only; data, fakes and the test context each have their own file.

```
src/
  users/
    users.module.ts
    users.controller.ts
    users.service.ts
  test/
    unit/
      users/
        users.controller.spec.ts            ← test logic only
      stripe/
        stripe.controller.spec.ts
    fixtures/
      users.fixtures.ts                     ← entities, payloads, option values
    mocks/
      users.mocks.ts                        ← service mocks, guard overrides
    support/
      test-context.ts                       ← defineTestContext
      unit/
        users-controller.test-context.ts    ← the subject's test context
```

Nothing sits loose at the root of `test/`, and no spec file grows anywhere near 1,000 lines: a spec that does is covering more than one subject.

---

## Fixtures and Mocks Files

The fixtures file exports data: factory functions for entities, payloads and the option values a `describe` sets. The mocks file exports fakes: service mocks pre-wired with `jest.fn()` and guard overrides. Neither contains test logic (`describe`, `it`, `expect`). The example below shows both halves together; in the suite they are `test/fixtures/users.fixtures.ts` and `test/mocks/users.mocks.ts`.

### What belongs here

- Factory functions that generate mock entities (User, Subscription, etc.) — fixtures
- Shared constants for auth provider payloads, and the option values a block sets (`SIGNED_OUT`) — fixtures
- Factory functions that generate mock service objects (pre-wired with `jest.fn()`) — mocks
- Guard override factories — mocks

### Example: users fixtures and mocks

```typescript
import { ExecutionContext } from "@nestjs/common";
import { AuthUser } from "../../users/guards/jwt-auth.guard";

// --- Entities ---

export function mockUser(overrides: Partial<ReturnType<typeof mockUser>> = {}) {
  return {
    id: "mock-user-id",
    provider_uid: "mock-provider-uid",
    name: null,
    email: null,
    stripe_customer_id: null,
    subscription_tier_id: "mock-subscription-id",
    is_banned: false,
    subscription_granted_by_admin: false,
    granted_subscription_id: null,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    ...overrides,
  };
}

export function mockUserWithSubscriptions(
  overrides: Partial<ReturnType<typeof mockUser>> = {},
) {
  return {
    ...mockUser(overrides),
    subscription_tier: mockSubscription(),
    granted_subscription: null,
  };
}

export function mockSubscription(overrides = {}) {
  return {
    id: "mock-sub-id",
    name: "basic",
    stripe_product_id: null,
    ...overrides,
  };
}

// --- Auth payloads ---

export const authUserPayload: AuthUser = {
  userId: "mock-provider-uid",
  orgId: "mock-org-id",
};

export const UNKNOWN_PROVIDER_UID = "unknown-provider-uid";

// --- Options a describe block sets ---

export const SIGNED_IN = "signed-in";
export const SIGNED_OUT = "signed-out";
export type Access = typeof SIGNED_IN | typeof SIGNED_OUT;

// --- Guard overrides (mocks file) ---

export function jwtGuardAllow() {
  return {
    canActivate: jest.fn((ctx: ExecutionContext) => {
      ctx.switchToHttp().getRequest().user = authUserPayload;
      return true;
    }),
  };
}

export function jwtGuardDeny() {
  return {
    canActivate: jest.fn(() => {
      throw new UnauthorizedException();
    }),
  };
}

// --- Service mocks (mocks file) ---

export function mockUsersService() {
  return {
    upsertByProviderUid: jest.fn(),
    findOneWithSubscriptions: jest.fn(),
    findByProviderUid: jest.fn(),
    findAll: jest.fn(),
    banUser: jest.fn(),
    unbanUser: jest.fn(),
  };
}
```

> Keep mock values stable (not random) in unit tests. Randomness belongs in integration tests via `TestDataGenerator`. Stable values make failures easy to read.

---

## Test File

The test file holds test logic only. What a test works on (the controller under test, its mocked service, the guard's behaviour) arrives through the test's context, as [The Test Context](testing-standards.md#the-test-context) requires: the test names it in its argument list and never builds it.

### The unit test context

Jest has no fixtures of its own, so each subject gets a test context built with `defineTestContext` (`test/support/test-context.ts`, copied from [Test Context for Jest](test-context-for-jest.md); the integration suite uses the same mechanism, see [Backend Integration Testing](backend-integration-testing.md)). It lives in `test/support/unit/<subject>.test-context.ts`, builds the subject and its mocks before each test, hands the test what it names, and puts everything back afterwards. Its options are the block's precondition, stated once on the `describe`.

`test/support/unit/users-controller.test-context.ts`:

```typescript
import { Test, type TestingModule } from "@nestjs/testing";
import { UsersController } from "../../../users/users.controller";
import { UsersService } from "../../../users/users.service";
import { JwtAuthGuard } from "../../../users/guards/jwt-auth.guard";
import { SIGNED_IN, SIGNED_OUT, type Access } from "../../fixtures/users.fixtures";
import { jwtGuardAllow, jwtGuardDeny, mockUsersService } from "../../mocks/users.mocks";
import { defineTestContext } from "../test-context";

/** What a `UsersController` unit test can name in its context. */
export type UsersControllerContext = {
  /** Option: whether the caller gets past the guard. Default: signed in. */
  access: Access;
  /** The compiled testing module, closed after the test. */
  module: TestingModule;
  /** The controller under test. */
  controller: UsersController;
  /** The mocked service the controller calls. */
  service: ReturnType<typeof mockUsersService>;
};

const GUARDS = { [SIGNED_IN]: jwtGuardAllow, [SIGNED_OUT]: jwtGuardDeny };

export const usersControllerTest = defineTestContext<UsersControllerContext, "access">({
  options: { access: SIGNED_IN },
  fixtures: {
    module: async ({ access }, use) => {
      const module = await Test.createTestingModule({
        controllers: [UsersController],
        providers: [{ provide: UsersService, useValue: mockUsersService() }],
      })
        .overrideGuard(JwtAuthGuard)
        .useValue(GUARDS[access]())
        .compile();
      await use(module);
      await module.close();
    },
    controller: async ({ module }, use) => {
      await use(module.get(UsersController));
    },
    service: async ({ module }, use) => {
      await use(module.get(UsersService));
    },
  },
});
```

The option is data (`SIGNED_IN`, `SIGNED_OUT` from the fixtures file); the fixture turns it into a fresh guard override for every test, so no mock's call history carries over from one test to the next.

### Test cases

`test/unit/users/users.controller.spec.ts`:

```typescript
describe("signed in", () => {
  const test = usersControllerTest();

  test("USR-LOG-001 logging in returns the user with their subscription", async ({ controller, service }) => {
    // Setup — the service knows the user.
    service.upsertByProviderUid.mockResolvedValue(mockUser());
    service.findOneWithSubscriptions.mockResolvedValue(mockUserWithSubscriptions());

    // Act
    const user = await controller.login(authUserPayload);

    // Assert
    expect(user).toMatchObject({
      id: expect.any(String),
      is_banned: expect.any(Boolean),
      subscription_tier: expect.any(Object),
    });
  });
});
```

What a mock returns is part of the scenario, so a test that depends on it says so in its Setup stage, from fixture values. The mock itself, the module and the guard come from the context. A block that needs another precondition creates its own `test` with that option (`usersControllerTest({ access: SIGNED_OUT })`).

A service's context does the same without the testing module where the service can be constructed directly: one fixture builds the service from its mocks, another hands the test the mock it reads in Assert.

---

## Testing Authentication Failures

Override the guard to throw `UnauthorizedException` — the same exception the real guard throws. Do not test the guard's internal logic in controller tests; the guard has its own test.

```typescript
// In the mocks file
import { UnauthorizedException, ForbiddenException } from "@nestjs/common";

export function jwtGuardDeny() {
  return { canActivate: jest.fn(() => { throw new UnauthorizedException(); }) };
}

export function clerkGuardDeny() {
  return { canActivate: jest.fn(() => { throw new UnauthorizedException(); }) };
}
```

---

## Testing Bad Request Errors

For controller unit tests, the `ValidationPipe` is **not active** (it's a global pipe applied at bootstrap, not in `Test.createTestingModule`). This means you cannot test DTO validation at the controller unit level — that is covered by integration tests.

At the unit level, test bad-request scenarios by mocking the service to throw a `BadRequestException` or `NotFoundException`:

```typescript
test("USR-BAN-003 banning a user who does not exist answers not found", async ({ controller, service }) => {
  // Setup — the service finds nobody.
  service.findByProviderUid.mockRejectedValue(new NotFoundException());

  // Act
  const ban = controller.banUser(UNKNOWN_PROVIDER_UID);

  // Assert
  await expect(ban).rejects.toMatchObject({ status: HttpStatus.NOT_FOUND });
});
```

DTO validation testing belongs in integration tests, where the full NestJS pipeline (including `ValidationPipe`) is active.

---

## Naming Tests

Names follow [Testing Standards](testing-standards.md#naming--an-action-and-its-consequence): the [test ID](testing-standards.md#every-test-has-an-id), then the action and its consequence, in plain English:

```typescript
// Bad — names the mechanism
test("should call upsertByProviderUid with userId and return result", ...);

// Bad — names the outcome only; what was done?
test("returns 404 when user does not exist", ...);

// Good
test("USR-LOG-001 logging in returns the user with their subscription", ...);
test("USR-BAN-003 banning a user who does not exist answers not found", ...);
```

---

## Anti-Patterns

| Anti-pattern | Why | Instead |
|---|---|---|
| Defining mock objects inline in test files | Duplicates data, breaks when shape changes | Use fixtures factory functions |
| Asserting specific error message strings | Brittle, breaks on wording changes | Assert `status` only |
| Asserting every field with exact values | Over-specified, couples test to implementation | Use `toMatchObject` with `expect.any()` |
| Testing guard internals in controller tests | Wrong scope | Guards have their own spec files |
| Random values in unit test fixtures | Makes failures hard to read | Use stable values; random belongs in integration tests |
| Calling `controller.login(...)` without setting up the guard | Skips the real auth path under test | The guard is an option of the test context, with an explicit default |
| A `buildModule()` call, or `Test.createTestingModule`, inside a test | Every test re-assembles the module; the scenario drowns in wiring | The test context builds it; the test names `controller` / `service` |
| A `let` assigned in `beforeEach` and read by the tests | Shared mutable state; the test does not say what it depends on | Name the fixture in the test's argument list |
| A spec, fixtures or mocks file beside the source | Test code spread through the app; one folder holds several kinds of file | `test/unit/<subject>/`, `test/fixtures/`, `test/mocks/` |
