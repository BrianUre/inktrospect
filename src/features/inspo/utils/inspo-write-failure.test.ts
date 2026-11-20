import { describe, expect, it } from "vitest";

import { databaseError, writeFailureCode } from "../fixtures/inspo-fixtures";
import { toInspoWriteFailure } from "./inspo-write-failure";

describe("toInspoWriteFailure", () => {
  it("a rate-limit error from the database becomes a rate-limit failure", () => {
    // Act
    const failure = toInspoWriteFailure(databaseError.rateLimited);

    // Assert
    expect(failure.code).toBe(writeFailureCode.rateLimited);
  });

  it("a full-backlog error from the database becomes a backlog-full failure", () => {
    // Act
    const failure = toInspoWriteFailure(databaseError.backlogFull);

    // Assert
    expect(failure.code).toBe(writeFailureCode.backlogFull);
  });

  it("a write that matched no row becomes a not-found failure", () => {
    // Act
    const failure = toInspoWriteFailure(databaseError.noRow);

    // Assert
    expect(failure.code).toBe(writeFailureCode.notFound);
  });

  it("any other database error becomes a generic save failure", () => {
    // Act
    const failure = toInspoWriteFailure(databaseError.unexpected);

    // Assert
    expect(failure.code).toBe(writeFailureCode.saveFailed);
  });
});
