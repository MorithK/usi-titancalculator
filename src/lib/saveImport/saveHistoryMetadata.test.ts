import { describe, expect, it } from "vitest";
import { formatArchivedSector } from "./saveHistoryMetadata";

describe("archive sector display", () => {
  it.each([[1,"S171"],[2,"A171"],[3,"P171"],[4,"U171"]] as const)(
    "formats region %s", (currentRegionId, expected) => {
      expect(formatArchivedSector({ currentRegionId, currentSector:171, currentSectorVariant:null })).toBe(expected);
    }
  );
  it("preserves sector variants", () => {
    expect(formatArchivedSector({currentRegionId:4,currentSector:167,currentSectorVariant:"B"})).toBe("U167B");
    expect(formatArchivedSector({currentRegionId:1,currentSector:95,currentSectorVariant:"A"})).toBe("S95A");
  });
  it("does not invent a sector for invalid metadata", () => {
    expect(formatArchivedSector({currentRegionId:5,currentSector:171,currentSectorVariant:null})).toBe("Unknown");
    expect(formatArchivedSector({currentRegionId:3,currentSector:171.5,currentSectorVariant:null})).toBe("Unknown");
  });
});
