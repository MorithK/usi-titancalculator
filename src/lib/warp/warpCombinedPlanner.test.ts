
import { describe, expect, it } from "vitest";
import { calculateCombinedWarpPlan } from "./warpCombinedPlanner";
import type { WarpNode } from "./warpPlanner";

const nodes: WarpNode[] = [
  {
    id: 6,
    name: "Specimen Gain",
    level: 0,
    maxLevel: 10,
    cost: "128",
    prerequisites: []
  },
  {
    id: 7,
    name: "Titan Battle",
    level: 0,
    maxLevel: 10,
    cost: "256",
    prerequisites: [6]
  },
  {
    id: 8,
    name: "Additional Upgrade",
    level: 0,
    maxLevel: 10,
    cost: "512",
    prerequisites: [6, 7]
  }
];

describe("Combined Warp planning", () => {
  const cases: {
    name: string;
    selectedIds: number[];
    expectedCost: string | null;
    expectedRemaining: string | null;
    sourceNodes: WarpNode[];
  }[] = [
    {
      name: "Specimen and Titan Battle",
      selectedIds: [6, 7],
      expectedCost: "384",
      expectedRemaining: "156",
      sourceNodes: nodes
    },
    {
      name: "Three upgrades sharing prerequisites",
      selectedIds: [6, 7, 8],
      expectedCost: "896",
      expectedRemaining: "668",
      sourceNodes: nodes
    },
    {
      name: "Missing prerequisite blocks plan",
      selectedIds: [7],
      expectedCost: null,
      expectedRemaining: null,
      sourceNodes: nodes
    },
    {
      name: "Purchased prerequisite is not charged",
      selectedIds: [7],
      expectedCost: "256",
      expectedRemaining: "28",
      sourceNodes: nodes.map(node =>
        node.id === 6
          ? { ...node, level: 1 }
          : node
      )
    },
    {
      name: "Purchased node explicitly selected for another level",
      selectedIds: [6, 7],
      expectedCost: "384",
      expectedRemaining: "156",
      sourceNodes: nodes.map(node =>
        node.id === 6
          ? { ...node, level: 1 }
          : node
      )
    }
  ];

  for (const scenario of cases) {
    it(scenario.name, () => {
      const result = calculateCombinedWarpPlan(
        scenario.sourceNodes,
        new Set(scenario.selectedIds),
        "228"
      );

      expect(result.totalCost).toBe(scenario.expectedCost);
      expect(result.remainingSkein).toBe(
        scenario.expectedRemaining
      );
    });
  }
});
