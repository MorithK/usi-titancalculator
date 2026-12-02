
export interface AspectRankProgress {
  currentLevel: number;
  currentRank: number;
  nextRank: number;
  nextRankLevel: number;
  levelsToNextRank: number;
}

/**
 * Aspect ranks are awarded at triangular-number thresholds:
 * 1, 3, 6, 10, 15, 21, ...
 *
 * Based on the existing Crew spreadsheet formula.
 */
export function calculateAspectRank(
  currentLevel: number
): AspectRankProgress {
  if (
    !Number.isSafeInteger(currentLevel) ||
    currentLevel < 0
  ) {
    throw new Error("Invalid Aspect level.");
  }

  const currentRank = Math.floor(
    (Math.sqrt(8 * currentLevel + 1) - 1) / 2
  );

  const nextRank = currentRank + 1;

  const nextRankLevel =
    (nextRank * (nextRank + 1)) / 2;

  return {
    currentLevel,
    currentRank,
    nextRank,
    nextRankLevel,
    levelsToNextRank: nextRankLevel - currentLevel
  };
}
