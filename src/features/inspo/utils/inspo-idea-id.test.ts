import { describe, expect, it } from "vitest";

import {
  ideaId,
  invalidIdeaIdCode,
  invalidIdeaIds,
} from "../fixtures/inspo-fixtures";
import { parseInspoIdeaId } from "./inspo-idea-id";

describe("parseInspoIdeaId", () => {
  it("parsing a submitted id returns it as a number", () => {
    // Act
    const result = parseInspoIdeaId(ideaId.submitted);

    // Assert
    expect(result).toEqual({ ok: true, value: ideaId.parsed });
  });

  it("parsing anything that isn't a positive whole number rejects it", () => {
    // Act
    const codes = invalidIdeaIds.map((value) => {
      const result = parseInspoIdeaId(value);

      return result.ok ? null : result.error.code;
    });

    // Assert
    expect(new Set(codes)).toEqual(new Set([invalidIdeaIdCode]));
  });
});
