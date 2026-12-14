import { describe, expect, it } from "vitest";
import { rateForImport, rateForGuestImport } from "../core/resourceImportRate";

const fragment = (perSecond: string | null) => ({ resourceTypeId: 4, resourceType: "Fragment", perSecond });

describe("remember inactive resource rates", () => {
  it("does not overwrite an inactive fragment rate with missing or zero data", () => {
    for (const rate of [null, "0", "0.00e+0"]) {
      expect(rateForImport(fragment(rate), 2)).toBeNull();
      expect(rateForGuestImport(fragment(rate), 2, "1.234567e90")).toBe("1.234567e90");
    }
  });
  it("accepts a new measured rate even when inactive", () => {
    expect(rateForImport(fragment("1.23e95"), 2)).toBe("1.23e95");
    expect(rateForGuestImport(fragment("1.23e95"), 2, "1e90")).toBe("1.23e95");
  });
  it("does not discard a genuine zero for an active fragment or specimen", () => {
    expect(rateForImport(fragment("0"), 3)).toBe("0");
    expect(rateForGuestImport(fragment("0"), 4, "1e90")).toBe("0");
    expect(rateForImport({resourceTypeId: 5, resourceType: "Specimen", perSecond: "0"}, 2)).toBe("0");
  });
  it("does not invent a rate when the guest has no earlier measurement", () => {
    expect(rateForGuestImport(fragment("0"), 2, null)).toBeNull();
  });
});
