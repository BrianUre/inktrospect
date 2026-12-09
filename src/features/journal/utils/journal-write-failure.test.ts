import { describe, expect, it } from "vitest";

import { databaseErrors, errorCodes } from "../fixtures/journal-fixtures";
import { toJournalWriteFailure } from "./journal-write-failure";

describe("toJournalWriteFailure", () => {
  it("a rate-limited write becomes a rate-limit error", () => {
    // Act
    const failure = toJournalWriteFailure(databaseErrors.rateLimited);

    // Assert
    expect(failure.code).toBe(errorCodes.rateLimited);
  });

  it("a write past the limit becomes a limit-reached error", () => {
    // Act
    const failure = toJournalWriteFailure(databaseErrors.limitReached);

    // Assert
    expect(failure.code).toBe(errorCodes.limitReached);
  });

  it("a write that conflicts with the journal's mode becomes a journal-changed error", () => {
    // Act
    const failure = toJournalWriteFailure(databaseErrors.noJournal);

    // Assert
    expect(failure.code).toBe(errorCodes.journalChanged);
  });

  it("no row matching becomes a not-found error", () => {
    // Act
    const failure = toJournalWriteFailure(databaseErrors.noRow);

    // Assert
    expect(failure.code).toBe(errorCodes.notFound);
  });

  it("any other failure becomes a save failure", () => {
    // Act
    const failure = toJournalWriteFailure(databaseErrors.other);

    // Assert
    expect(failure.code).toBe(errorCodes.saveFailed);
  });
});
