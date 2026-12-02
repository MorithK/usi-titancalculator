
import { describe, expect, it } from "vitest";
import { calculateAspectRank } from "../crewAspectRank";

describe("calculateAspectRank", () => {
  it.each([
    [0, 0, 1],
    [1, 1, 2],
    [2, 1, 1],
    [3, 2, 3],
    [5, 2, 1],
    [6, 3, 4],
    [10, 4, 5],
    [20, 5, 1],
    [21, 6, 7],
    [45, 9, 10],
    [55, 10, 11]
  ])(
    "level %i gives rank %i with %i levels remaining",
    (level, expectedRank, expectedRemaining) => {
      const result = calculateAspectRank(level);

      expect(result.currentRank).toBe(expectedRank);
      expect(result.levelsToNextRank).toBe(
        expectedRemaining
      );
    }
  );

  it("rejects invalid levels", () => {
    for (const level of [-1, 1.5, NaN, Infinity]) {
      expect(() => calculateAspectRank(level)).toThrow(
        "Invalid Aspect level."
      );
    }
  });
});
