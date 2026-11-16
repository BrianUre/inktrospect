import { describe, expect, it } from "vitest";

import { swipeTimestamps } from "../fixtures/prompt-fixtures";
import { isSwipingTooFast, recordSwipe } from "./swipe-pace";

describe("isSwipingTooFast", () => {
  it("three swipes in quick succession count as rushing", () => {
    // Act
    const result = isSwipingTooFast(swipeTimestamps.rushed);

    // Assert
    expect(result).toBe(true);
  });

  it("a pause between swipes does not count as rushing", () => {
    // Act
    const result = isSwipingTooFast(swipeTimestamps.relaxed);

    // Assert
    expect(result).toBe(false);
  });

  it("too few swipes never count as rushing", () => {
    // Act
    const result = isSwipingTooFast(swipeTimestamps.tooFew);

    // Assert
    expect(result).toBe(false);
  });
});

describe("recordSwipe", () => {
  it("recording a swipe keeps only the most recent timestamps", () => {
    // Act
    const result = recordSwipe(swipeTimestamps.history, swipeTimestamps.next);

    // Assert
    expect(result).toEqual(swipeTimestamps.afterRecording);
  });
});
