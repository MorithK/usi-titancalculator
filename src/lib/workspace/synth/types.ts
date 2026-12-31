/** The save contains effective per-craft costs and mastery bonuses, not the
 * final Synth Speed or Fixture Creation Speed totals. Store decimal strings.
 */
export interface SynthIngredient {
  resourceId: string;
  amount: string;
}

export interface SynthRecipe {
  id: string;
  tier: number;
  name: string;
  level: number;
  xp: number;
  nextLevelAt: number | null;
  locked: boolean;
  infinite: boolean;
  stock: string;
  timeCost: string;
  outputBonus: number;
  ingredients: SynthIngredient[];
}

export interface SynthSlot {
  id: string;
  on: boolean;
  locked: boolean;
  crafting: boolean;
  recipeId: string | null;
  goalId: string | null;
  progress: string;
  progressNeeded: string;
}

export interface TitanFixture {
  id: string;
  name: string;
  factor: string;
  level: number;
  progress: string;
  unlocked: boolean;
}

export interface TitanModule {
  id: string;
  name: string;
  tier: number;
  level: number;
  active: boolean;
  locked: boolean;
}
export interface ModuleQueueEntry {
  moduleId: string;
  count: number;
}

export interface SynthSnapshot {
  /** Optional for older saved calculator snapshots. */
  modules?: TitanModule[];
  moduleQueue?: ModuleQueueEntry[];
  moduleQueueEnabled?: boolean;
  moduleQueueRepeat?: boolean;
  activeModuleCraft?: string | null;
  recipes: SynthRecipe[];
  slots: SynthSlot[];
  fixtures: TitanFixture[];
  activeFixtureId: string | null;
  fixtureAutoCheapest: boolean;
  fixtureQueueEnabled: boolean;
  sourceTimestamp: number | null;
}
