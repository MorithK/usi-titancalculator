
import { describe, expect, it } from "vitest";
import { projectResourceBalances } from "@/lib/workspace/core/resourceProjection";
import type { WorkspaceResource } from "@/types/playerWorkspace";

function resource(
  id: number,
  amount: string,
  rate: string
): WorkspaceResource {
  return {
    resourceTypeId: id,
    gameResourceKey: `test-${id}`,
    resourceName: `Resource ${id}`,
    resourceType: "Fragment",
    amount,
    perSecond: rate,
    rawPerSecond: null
  };
}

describe("resource projection", () => {
  const start = 1_000_000;

  it("accumulates active resources", () => {
    const result = projectResourceBalances({
      resources: [resource(1, "1000", "10")],
      farmingRegionId: 1,
      asOfMs: start
    }, start + 30_000);

    expect(result[0].amount).toBe("1300");
  });

  it("does not accumulate inactive fragments", () => {
    const result = projectResourceBalances({
      resources: [resource(3, "1000", "10")],
      farmingRegionId: 1,
      asOfMs: start
    }, start + 30_000);

    expect(result[0].amount).toBe("1000");
  });

  it("does not double-count repeated projections", () => {
    const original = resource(1, "1000", "10");

    const checkpoint = {
      resources: [original],
      farmingRegionId: 1,
      asOfMs: start
    };

    const first = projectResourceBalances(
      checkpoint,
      start + 30_000
    );

    const second = projectResourceBalances(
      checkpoint,
      start + 50_000
    );

    expect(first[0].amount).toBe("1300");
    expect(second[0].amount).toBe("1500");

    // The original checkpoint remains unchanged.
    expect(original.amount).toBe("1000");
  });
  
  it("accumulates resources in the correct regions", () => {
    const initialResources = [
      resource(2, "1000", "10"),
      resource(4, "1000", "10")
    ];
  
    // First 30 seconds farming Surface.
    const surface = projectResourceBalances({
      resources: initialResources,
      farmingRegionId: 1,
      asOfMs: start
    }, start + 30_000);
  
    expect(surface[0].amount).toBe("1300");
    expect(surface[1].amount).toBe("1000");
  
    // Switch to Penumbra after 30 seconds.
    // The new checkpoint uses the settled balances.
    const penumbra = projectResourceBalances({
      resources: surface,
      farmingRegionId: 3,
      asOfMs: start + 30_000
    }, start + 50_000);
  
    expect(penumbra[0].amount).toBe("1300");
    expect(penumbra[1].amount).toBe("1200");
  
    // The initial resources remain unchanged.
    expect(initialResources[0].amount).toBe("1000");
    expect(initialResources[1].amount).toBe("1000");
  });
  
});
