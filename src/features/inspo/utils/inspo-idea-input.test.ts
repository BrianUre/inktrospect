import { describe, expect, it } from "vitest";

import {
  categoryFieldErrorKey,
  categoryId,
  description,
  title,
  titleFieldErrorKey,
} from "../fixtures/inspo-fixtures";
import { InvalidInspoIdeaInputError } from "../types/errors";
import { parseInspoIdeaInput } from "./inspo-idea-input";

describe("parseInspoIdeaInput", () => {
  it("parsing a full idea trims the text and reads the category as a number", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.padded,
      description: description.padded,
      categoryId: categoryId.submitted,
    });

    // Assert
    expect(result).toEqual({
      ok: true,
      value: {
        title: title.valid,
        description: description.valid,
        categoryId: categoryId.parsed,
      },
    });
  });

  it("parsing a title alone leaves the description and category empty", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.valid,
      description: null,
      categoryId: null,
    });

    // Assert
    expect(result).toEqual({
      ok: true,
      value: { title: title.valid, description: null, categoryId: null },
    });
  });

  it("parsing blank optional fields treats them as empty", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.valid,
      description: description.blank,
      categoryId: categoryId.empty,
    });

    // Assert
    expect(result).toMatchObject({
      ok: true,
      value: { description: null, categoryId: null },
    });
  });

  it("parsing a blank title rejects it with a field error", () => {
    // Act
    const result = parseInspoIdeaInput({ title: title.blank });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: new InvalidInspoIdeaInputError({}).code,
        fieldErrors: { [titleFieldErrorKey]: expect.any(String) },
      },
    });
  });

  it("parsing a title over the length limit rejects it", () => {
    // Act
    const result = parseInspoIdeaInput({ title: title.tooLong });

    // Assert
    expect(result.ok).toBe(false);
  });

  it("parsing a description over the length limit rejects it", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.valid,
      description: description.tooLong,
    });

    // Assert
    expect(result.ok).toBe(false);
  });

  it("parsing a category that isn't an id rejects it with a field error", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.valid,
      categoryId: categoryId.malformed,
    });

    // Assert
    expect(result).toMatchObject({
      ok: false,
      error: { fieldErrors: { [categoryFieldErrorKey]: expect.any(String) } },
    });
  });

  it("parsing a negative category rejects it", () => {
    // Act
    const result = parseInspoIdeaInput({
      title: title.valid,
      categoryId: categoryId.negative,
    });

    // Assert
    expect(result.ok).toBe(false);
  });
});
