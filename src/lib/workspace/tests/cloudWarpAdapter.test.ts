
import { describe, expect, it } from "vitest";

import type {
  WarpDefinition,
  WarpNodeDefinition
} from "@/lib/saveImport/importDefinitions";

import {
  mapCloudWarps,
  type CloudWarpData
} from "../warp/cloudWarpAdapter";

const definitions: WarpDefinition[] = [{
  warp_id: 3,
  warp_name: "Test Warp",
  game_save_key: "TestWarp",
  skein_resource_key: "TestSkein"
}];

const nodeDefinitions: WarpNodeDefinition[] = [{
  warp_node_id: 7,
  warp_id: 3,
  node_name: "Test Node",
  save_name: "TestWarpNode",
  max_level: 10
}];

const data: CloudWarpData = {
  warps: [{
    warp_id: 3,
    unlocked: true,
    max_difficulty: 172,
    num_completions: 4,
    current_skein: "123.456",
    lifetime_skein: "98765.4321"
  }],
  nodes: [{
    warp_node_id: 7,
    current_level: 6,
    unlocked: true
  }],
  tetheredWarpId: 3,
  residium: "100000000000000000000"
};

describe("cloud Warp adapter", () => {
  it("preserves Warp progression and precise balances", () => {
    const result = mapCloudWarps(
      data,
      definitions,
      nodeDefinitions
    );

    expect(result.tetheredWarpName).toBe("Test Warp");
    expect(result.residium)
      .toBe("100000000000000000000");

    expect(result.warps[0]).toEqual({
      warpName: "Test Warp",
      unlocked: true,
      maxDifficulty: 172,
      numCompletions: 4,
      currentSkein: "123.456",
      lifetimeSkein: "98765.4321"
    });

    expect(result.nodes[0]).toEqual({
      saveName: "TestWarpNode",
      level: 6,
      unlocked: true
    });
  });

  it("preserves a pre-Titan Rumina tether", () => {
    const result = mapCloudWarps(
      { ...data, tetheredWarpId: null },
      definitions,
      nodeDefinitions
    );
  
    expect(result.tetheredWarpName).toBe("Rumina");
  });
  
  it("rejects an unsupported Warp tether ID", () => {
    expect(() =>
      mapCloudWarps(
        { ...data, tetheredWarpId: 999 },
        definitions,
        nodeDefinitions
      )
    ).toThrow("Unsupported cloud Warp tether");
  });

  it("rejects missing Warp node data", () => {
    expect(() =>
      mapCloudWarps(
        { ...data, nodes: [] },
        definitions,
        nodeDefinitions
      )
    ).toThrow("Missing or duplicate Warp node");
  });

  it("rejects levels above the node maximum", () => {
    expect(() =>
      mapCloudWarps(
        {
          ...data,
          nodes: [{
            warp_node_id: 7,
            current_level: 11,
            unlocked: true
          }]
        },
        definitions,
        nodeDefinitions
      )
    ).toThrow("Invalid Warp node");
  });

  it("rejects invalid Skein balances", () => {
    expect(() =>
      mapCloudWarps(
        {
          ...data,
          warps: [{
            ...data.warps[0],
            current_skein: "-1"
          }]
        },
        definitions,
        nodeDefinitions
      )
    ).toThrow("Invalid Warp state");
  });
});
