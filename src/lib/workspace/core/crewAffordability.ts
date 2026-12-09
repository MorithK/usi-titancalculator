// Resource-funded Crew, Compute and Reactor upgrades use system upgrade tables.
// Legacy Crew DTO/RPC names are retained for compatibility; Humanity/Corruption
// point purchases and Spliced Crew rank allocations are separate systems.

import Decimal from "decimal.js";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { CrewPurchaseDefinition } from "./workspacePurchasePreview";
import { calculateNextLevelCost } from "@/utils/upgradeMath";
import { calculateTimeToAfford, combineAffordability, type Affordability } from "@/utils/timeToAfford";
import { isResourceActive } from "./resourceActivity";

export interface CrewAffordability {
  status: "priced" | "locked" | "maxed";
  level: number;
  nextCost: string | null;
  remaining: Record<number, string>;
  time: Affordability;
}

/**
 * Calculates the next purchase cost and time to afford
 * for a Crew, Compute, or Reactor upgrade.
 *
 * Uses only the simulated workspace and public pricing.
 * Does not mutate state or access Supabase.
 */
export function getCrewAffordability(
  snapshot: PlayerSnapshot,
  definition: CrewPurchaseDefinition
): CrewAffordability {
  const upgrade = snapshot.crewUpgrades.find(
    item => item.crewUpgradeId === definition.system_upgrade_id
  );

  if (!upgrade) {
    throw new Error(
      `Missing Crew upgrade ${definition.system_upgrade_id}.`
    );
  }

  const level = upgrade.level;

  const surface = snapshot.progression.regions.find(
    region => region.regionId === 1
  );

  if (!surface) {
    throw new Error("Surface progression is missing.");
  }

  const unavailable = (
    status: "locked" | "maxed"
  ): CrewAffordability => ({
    status,
    level,
    nextCost: null,
    remaining: {},
    time: { status: "no-target" }
  });

  if (
    surface.currentRunHighest <
    (definition.sector_unlock ?? 0)
  ) {
    return unavailable("locked");
  }

  if (level >= 2147483647) {
    return unavailable("maxed");
  }

  const nextCost = calculateNextLevelCost(
    definition.base_cost,
    definition.scale,
    level
  );

  // Resource ID 10 represents all five Specimens.
  const resourceIds =
    definition.resource_type_id === 10
      ? [5, 6, 7, 8, 9]
      : [definition.resource_type_id];

  const remaining: Record<number, string> = {};
  const times: Affordability[] = [];

  for (const resourceId of resourceIds) {
    const resource = snapshot.resources.find(
      item => item.resourceTypeId === resourceId
    );

    if (!resource) {
      times.push({ status: "invalid" });
      continue;
    }

    const amount = new Decimal(resource.amount);
    const cost = new Decimal(nextCost);

    if (
      !amount.isFinite() ||
      amount.isNegative() ||
      !cost.isFinite()
    ) {
      times.push({ status: "invalid" });
      continue;
    }

    remaining[resourceId] = Decimal.max(
      cost.minus(amount),
      0
    ).toString();

    const active = isResourceActive(
      resource.resourceTypeId,
      resource.resourceType,
      snapshot.farmingRegionId
    );

    // Unknown production must not be reported as zero.
    if (active && resource.perSecond === null) {
      times.push(
        amount.gte(cost)
          ? { status: "ready" }
          : { status: "invalid" }
      );
      continue;
    }

    times.push(
      calculateTimeToAfford(
        resource.amount,
        active ? (resource.perSecond ?? "0") : "0",
        nextCost
      )
    );
  }

  return {
    status: "priced",
    level,
    nextCost,
    remaining,
    time: combineAffordability(times)
  };
}
