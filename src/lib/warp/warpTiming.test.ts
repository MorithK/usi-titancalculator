
import { describe, expect, it } from "vitest";

import {
  calculateWarpTime,
  formatWarpDuration
} from "./warpTiming";

describe("Warp timing calculations", () => {
  const cases = [
    ["Already affordable", "0", 0],
    ["One Warp cycle", "50", 90],
    ["Two Warp cycles", "75", 210],
    ["Three Warp cycles", "125", 330]
  ] as const;

  for (const [name, remainingSkein, expectedSeconds] of cases) {
    it(name, () => {
      const actual = calculateWarpTime({
        remainingSkein,
        skeinPerCharge: "50",
        chargeSeconds: 30,
        dischargeSeconds: 90,
        remainingDischargeSeconds: 60
      });

      expect(actual).toBe(expectedSeconds);
      expect(formatWarpDuration(actual)).toBeTruthy();
    });
  }
});
