
import { describe, expect, it } from "vitest";

import type { CoreDefinition } from
  "@/lib/saveImport/importDefinitions";

import {
  mapCloudTitanComponents,
  type CloudTitanComponent
} from "../core/cloudTitanAdapter";

const definitions: CoreDefinition[] = [
  {
    core_upgrade_id: 2,
    core_upgrade_name: "Test Weapon",
    component_type: "Weapon",
    game_component_id: "weapon",
    game_upgrade_prefix: "CoreTitanWeapon"
  },
  {
    core_upgrade_id: 4,
    core_upgrade_name: "Test Array",
    component_type: "Array",
    game_component_id: "array",
    game_upgrade_prefix: "CoreTitanArray"
  },
  {
    core_upgrade_id: 5,
    core_upgrade_name: "Test Shield",
    component_type: "Shield",
    game_component_id: "shield",
    game_upgrade_prefix: "CoreTitanShield"
  },
  {
    core_upgrade_id: 6,
    core_upgrade_name: "Test Utility",
    component_type: "Utility",
    game_component_id: "utility",
    game_upgrade_prefix: "CoreTitanUtility"
  }
];

const rows: CloudTitanComponent[] = [
  { slot_number: 1, core_upgrade_id: 2, current_level: 10 },
  { slot_number: 2, core_upgrade_id: 2, current_level: 20 },
  { slot_number: 3, core_upgrade_id: 2, current_level: 30 },
  { slot_number: 4, core_upgrade_id: 4, current_level: 5 },
  { slot_number: 5, core_upgrade_id: 5, current_level: 7 }
];

describe("cloud Titan equipment adapter", () => {
  it("maps five permanent slots without inventing utilities", () => {
    const result = mapCloudTitanComponents(rows, definitions);

    expect(result).toHaveLength(5);
    expect(result[0].level).toBe(10);
    expect(result[0].gameSaveKey).toBe("CoreTitanWeapon0");
    expect(result.some(item => item.slotNumber === 6)).toBe(false);
  });

  it("preserves an explicitly empty utility slot", () => {
    const result = mapCloudTitanComponents(
      [
        ...rows,
        { slot_number: 6, core_upgrade_id: null, current_level: 0 },
        { slot_number: 7, core_upgrade_id: 6, current_level: 3 }
      ],
      definitions
    );

    expect(result).toHaveLength(6);
    expect(result.some(item => item.slotNumber === 6)).toBe(false);
    expect(result.find(item => item.slotNumber === 7)?.level).toBe(3);
  });

  it("rejects missing permanent equipment", () => {
    expect(() =>
      mapCloudTitanComponents(rows.slice(1), definitions)
    ).toThrow("Missing permanent Titan slot 1");
  });

  it("rejects duplicate equipped utilities", () => {
    expect(() =>
      mapCloudTitanComponents(
        [
          ...rows,
          { slot_number: 6, core_upgrade_id: 6, current_level: 1 },
          { slot_number: 7, core_upgrade_id: 6, current_level: 2 }
        ],
        definitions
      )
    ).toThrow("Duplicate Titan utility");
  });
});

