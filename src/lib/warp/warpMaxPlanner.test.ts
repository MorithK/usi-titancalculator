
import { describe, expect, it } from "vitest";
import { calculateWarpMax } from "./warpMaxPlanner";
import type { WarpNode } from "./warpPlanner";

const nodes: WarpNode[] = [
  {
    id: 1,
    name: "Prerequisite",
    level: 1,
    maxLevel: 10,
    cost: "128",
    prerequisites: []
  },
  {
    id: 2,
    name: "Target",
    level: 3,
    maxLevel: 10,
    cost: "256",
    prerequisites: [1]
  }
];

describe("Warp maximum-level calculations", () => {
  it("calculates seven remaining levels", () => {
    const result = calculateWarpMax(2, nodes, "228");

    expect(result.status).toBe("available");
    expect(result.levelsRemaining).toBe(7);
    expect(result.totalCost).toBe("1792");
  });

  it("identifies a locked upgrade", () => {
    const lockedNodes = nodes.map(node =>
      node.id === 1
        ? { ...node, level: 0 }
        : node
    );

    const result = calculateWarpMax(
      2,
      lockedNodes,
      "228"
    );

    expect(result.status).toBe("locked");
    expect(result.totalCost).toBeNull();
  });

  it("identifies an already maxed upgrade", () => {
    const maxedNodes = nodes.map(node =>
      node.id === 2
        ? { ...node, level: 10 }
        : node
    );

    const result = calculateWarpMax(
      2,
      maxedNodes,
      "228"
    );

    expect(result.status).toBe("maxed");
    expect(result.levelsRemaining).toBe(0);
    expect(result.totalCost).toBe("0");
  });
});
