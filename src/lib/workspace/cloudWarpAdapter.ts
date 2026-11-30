
import Decimal from "decimal.js";

import type {
  WarpDefinition,
  WarpNodeDefinition
} from "@/lib/saveImport/importDefinitions";

import type {
  ImportedWarps
} from "@/lib/saveImport/extractors/warps";

export interface CloudWarp {
  warp_id: number;
  unlocked: boolean;
  max_difficulty: number;
  num_completions: number;
  current_skein: string;
  lifetime_skein: string;
}

export interface CloudWarpNode {
  warp_node_id: number;
  current_level: number;
  unlocked: boolean;
}

export interface CloudWarpData {
  warps: CloudWarp[];
  nodes: CloudWarpNode[];
  tetheredWarpId: number | null;
  residium: string;
}

function validLevel(value: number, maximum: number): boolean {
  return Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= maximum;
}

function validAmount(value: string): boolean {
  try {
    const amount = new Decimal(value);
    return amount.isFinite() && !amount.isNegative();
  } catch {
    return false;
  }
}

/**
 * Converts authenticated Warp records to the same
 * structure used by the game-save extractor.
 *
 * No database access or mutation occurs here.
 */
export function mapCloudWarps(
  data: CloudWarpData,
  definitions: WarpDefinition[],
  nodeDefinitions: WarpNodeDefinition[]
): ImportedWarps {
  const supportedIds = new Set(
    nodeDefinitions.map(node => node.warp_id)
  );

  const supported = definitions.filter(
    warp => supportedIds.has(warp.warp_id)
  );

  if (supported.length === 0) {
    throw new Error("No supported Warp definitions.");
  }

  if (!validAmount(data.residium)) {
    throw new Error("Invalid Residium balance.");
  }

  const tetheredWarpName =
  data.tetheredWarpId === null
    ? "Rumina"
    : supported.find(
        warp => warp.warp_id === data.tetheredWarpId
      )?.warp_name;

  if (!tetheredWarpName) {
    throw new Error("Unsupported cloud Warp tether.");
  }
  const seenWarps = new Set<number>();

  const warps = supported.map(definition => {
    const matches = data.warps.filter(
      row => row.warp_id === definition.warp_id
    );

    if (
      matches.length !== 1 ||
      seenWarps.has(definition.warp_id)
    ) {
      throw new Error(
        `Missing or duplicate Warp ${definition.warp_name}.`
      );
    }

    seenWarps.add(definition.warp_id);
    const row = matches[0];

    if (
      typeof row.unlocked !== "boolean" ||
      !validLevel(row.max_difficulty, 2147483647) ||
      !validLevel(row.num_completions, 2147483647) ||
      !validAmount(row.current_skein) ||
      !validAmount(row.lifetime_skein)
    ) {
      throw new Error(
        `Invalid Warp state for ${definition.warp_name}.`
      );
    }

    return {
      warpName: definition.warp_name,
      unlocked: row.unlocked,
      maxDifficulty: row.max_difficulty,
      numCompletions: row.num_completions,
      currentSkein: row.current_skein,
      lifetimeSkein: row.lifetime_skein
    };
  });

  const nodes = nodeDefinitions.map(definition => {
    const matches = data.nodes.filter(
      row => row.warp_node_id === definition.warp_node_id
    );

    if (matches.length !== 1) {
      throw new Error(
        `Missing or duplicate Warp node ${definition.save_name}.`
      );
    }

    const row = matches[0];

    if (
      !validLevel(row.current_level, definition.max_level) ||
      typeof row.unlocked !== "boolean"
    ) {
      throw new Error(
        `Invalid Warp node ${definition.save_name}.`
      );
    }

    return {
      saveName: definition.save_name,
      level: row.current_level,
      unlocked: row.unlocked
    };
  });

  return {
    tetheredWarpName,
    residium: data.residium,
    warps,
    nodes
  };
}
