
import { describe, expect, it } from "vitest";

import {
  calculateWarpObjective,
  type WarpNode
} from "./warpPlanner";

const nodes: WarpNode[] = [
  {
    id: 1,
    name: "Warp Discharge Speed",
    level: 10,
    maxLevel: 10,
    cost: "64",
    prerequisites: []
  },
  {
    id: 6,
    name: "Specimen Gain",
    level: 0,
    maxLevel: 10,
    cost: "128",
    prerequisites: [1]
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
    name: "Another Upgrade",
    level: 0,
    maxLevel: 10,
    cost: "512",
    prerequisites: [6, 7]
  }
];

describe("Warp objective calculations", () => {
  const cases: {
    name: string;
    nodes: WarpNode[];
    selected: number[];
    targetId: number;
    expectedStatus: string;
    expectedRemaining: string | null;
  }[] = [
    {
      name: "Titan Battle with Specimen Gain selected",
      nodes,
      selected: [6, 7],
      targetId: 7,
      expectedStatus: "planned",
      expectedRemaining: "372.06"
    },
    {
      name: "Titan Battle without Specimen Gain selected",
      nodes,
      selected: [7],
      targetId: 7,
      expectedStatus: "locked",
      expectedRemaining: null
    },
    {
      name: "Titan Battle with Specimen Gain purchased",
      nodes: nodes.map(node =>
        node.id === 6 ? { ...node, level: 1 } : node
      ),
      selected: [7],
      targetId: 7,
      expectedStatus: "unlocked",
      expectedRemaining: "244.06"
    },
    {
      name: "Upgrade requiring Specimen Gain and Titan Battle",
      nodes,
      selected: [6, 7, 8],
      targetId: 8,
      expectedStatus: "planned",
      expectedRemaining: "884.06"
    },
    {
      name: "Titan Battle level 3 to 4",
      nodes: nodes.map(node =>
        node.id === 7
          ? { ...node, level: 3 }
          : node.id === 6
            ? { ...node, level: 1 }
            : node
      ),
      selected: [7],
      targetId: 7,
      expectedStatus: "unlocked",
      expectedRemaining: "244.06"
    },
    {
      name: "Maxed Titan Battle",
      nodes: nodes.map(node =>
        node.id === 7
          ? { ...node, level: 10 }
          : node
      ),
      selected: [7],
      targetId: 7,
      expectedStatus: "maxed",
      expectedRemaining: null
    }
  ];

  for (const scenario of cases) {
    it(scenario.name, () => {
      const result = calculateWarpObjective(
        scenario.targetId,
        scenario.nodes,
        new Set(scenario.selected),
        "11.94"
      );

      expect(result.status).toBe(scenario.expectedStatus);
      expect(result.remainingSkein).toBe(
        scenario.expectedRemaining
      );
    });
  }
});
