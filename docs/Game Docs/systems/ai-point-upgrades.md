# AI Point upgrades: automation and quality of life

Observed screenshots 2026-12-11 173110/173135/173152; mapped by matching names/order to decoded 172546 save records. 60 visible upgrades, 57 purchased, 1520 AI Points displayed. All rows purchased except those explicitly marked. Purchase availability is distinct from enabled automation settings. Costs of purchased upgrades not displayed. Four additional zero-purchased save IDs (AIFleetRepeatRun, AISynthPin, AIVoidAutoMerge, AIShardStatView) are absent from screenshots; availability and behavior unknown. Accumulation and Consumables not covered here. Preserve exact spelling of save IDs, including AIPanelOrgainze. Static definitions belong in Supabase; player purchase state and enabled settings separate. No SQL changes.

| Category | Upgrade | Save name | Behavior |
|---|---|---|---|
| Automation 1 | Core Auto Upgrade | AICoreAutoBuy | Auto purchases core upgrades every 5 seconds |
|  | Compute Auto Salvage | AIComputeSalvageAuto | Adjusts salvage consumption based on 1% income |
|  | Compute Power Auto | AIComputePowerAuto | Purchases power at 50% total Void Matter |
|  | Compute Optimize Button | AIComputeOptimize | Manual optimal power distribution |
|  | Compute Auto Optimize | AIComputeAuto | Optimizes every 10 seconds |
|  | Smart Craft | AISynthSmartCraft1 | Automatic prerequisite crafting for slot 1 |
|  | Smart Craft 2 | AISynthSmartCraft2 | Automatic prerequisite crafting for slot 2 |
|  | Smart Craft 3 | AISynthSmartCraft3 | Automatic prerequisite crafting for slot 3 |
|  | Smart Craft 4 | AISynthSmartCraft4 | Automatic prerequisite crafting for slot 4 |
|  | Module Queue | AISynthModuleAutoCraft | Coordinates all Synths for specified queued modules |
|  | Synth Upgrades Buy Max | AISynthBuyMax | Affordable upgrades in current sort order |
|  | Synth Upgrades Auto Buy | AISynthAutoBuy | Automatic buy max |
|  | Reactor Auto Buy | AIReactorAutoBuy | Affordable upgrades with positive power gain |
|  | Reactor Power Manager | AIReactorPowerManager | Highest power boosts maintaining power gain |
|  | Reactor VM Manager | AIReactorAutoVoidMatter | Conversion based on income |
|  | Research Auto Select | AIResearchAuto | Next research upon completion |
|  | Base Auto Upgrade | AIBaseAutoUpgrade | Affordable building upgrades |
|  | Auto Warp | AIAutoWarp | Lowest non-capped warp when all cores charged; works offline |
|  | Warp Upgrades Buy Max | AIWarpBuyMax | Affordable upgrades cheapest first |
|  | Warp Upgrades Auto Buy | AIWarpAutoBuy | Automatic buy max |
| Automation 2 | Crew XP/Skill Auto Buy | AICrewAutoBuy | XP/Skill when cost is 50% total Resources |
|  | Crew Stat Auto Switcher | AICrewSkillStatSwitch | Lowest time to level |
|  | Crew Reprint Button | AICrewReprint | Retire and reprint |
|  | Crew Auto Reprint | AICrewAutoReprint | Reprint at designated stat level gain; optional reassignment |
|  | Fixtures Auto Select | AIFixtureAuto | Start another fixture upon completion |
|  | Research Data Core Auto | AIResearchDataCoreAuto | Distribute Data Cores among selected sections |
|  | Overdrive Auto | AIReactorOverdriveAuto | Use or switch Overdrive when full |
|  | Overdrive Charge Auto | AIReactorOverdriveIndividualAutoBuy | Select charge-speed upgrades for auto buy |
|  | Fleet Repeat Auto Battle | AIFleetRepeatAuto | Rerun battles for improvement |
|  | Fleet Repeat Auto Improve | AIFleetRepeatAutoImprove | Attempt to remove ship |
|  | Fleet Auto Spend Instability | AIFleetAutoSpendInstability | Spend capped Instability on lowest upgrade; unpurchased 300 AI |
|  | Infusion Auto Buy | AISpliceInfusionAuto | Auto purchase Spliced Crew Infusions |
|  | Adaptations Auto Cheapest | AISpliceAdaptationCheapest | Lowest time to level |
|  | Splice Aspect Automation | AISpliceAspectAutomation | Discipline and Aspect focus settings |
|  | Compute Strata Auto Buy | AIComputeStrataAutobuy | Throughput and Expertise Gain auto purchase |
|  | Compute Strata Expertise Priority | AIStrataExpertisePriority | One level each upgrade first |
|  | Compute Strata Growth Auto Next | AIStrataGrowthAutoNext | Next Growth on cap |
|  | Powercell Auto Buy | AIPowercellAutoBuy | Affordable Powercell Overdrive Charge Speed upgrades |
| Quality of Life | Auto Advance | AIAutoAdvance | Movement auto advance button |
|  | Custom Tab Order | AIPanelOrgainze | Rearrange main tabs; unpurchased 25 AI |
|  | Auto Navigate | AISectorNavigation | Navigate to selected sector |
|  | Auto Navigate Distance | AIDistanceNavigation | Set distance and hold position |
|  | Loadout 1 | AILoadout1 | Unlock one loadout slot |
|  | Loadout 2 | AILoadout2 | Unlock one loadout slot |
|  | Loadout 3 | AILoadout3 | Unlock one loadout slot |
|  | Loadout 4 | AILoadout4 | Unlock one loadout slot |
|  | Loadout 5 | AILoadout5 | Unlock one loadout slot |
|  | Loadout 6 | AILoadout6 | Unlock one loadout slot |
|  | Loadout 7 | AILoadout7 | Unlock one loadout slot |
|  | Loadout 8 | AILoadout8 | Unlock one loadout slot |
|  | Loadout 9 | AILoadout9 | Unlock one loadout slot |
|  | Loadout 10 | AILoadout10 | Unlock one loadout slot |
|  | Loadout 11 | AILoadout11 | Unlock one loadout slot |
|  | Loadout 12 | AILoadout12 | Unlock one loadout slot |
|  | Increased Offline Max | AIOfflineTime | 1 to 4 days; accuracy warning; unpurchased 50 AI |
|  | Custom Module Order | AIModuleOrganize | Rearrange modules |
|  | Base Loadouts | AIBaseLoadouts | 6 loadouts per base |
|  | Fighter Spec Point Loadouts | AIFighterSpecPointLoadouts | 6 loadouts |
|  | Titan Array Loadouts | AITitanArrayLoadouts | 6 loadouts |
|  | Iteration Point Loadouts | AIIterationPointLoadouts | 6 loadouts |


## AI consumables (2026-12-11)
Screenshot 173414, AI balance 1520. Five visible one-use consumables; purchase and use confirmation checkboxes both unchecked. Costs and owned counts are observed, not inferred.

| Consumable | AI cost | Owned | Effect and availability |
|---|---:|---:|---|
| Extra Retrofit | 50 | 14 | +1 retrofit for current run, requires retrofits unlocked, lost on prestige; unusable due to unlimited retrofits |
| 6 Hour Time Skip | 125 | 0 | Six hours of offline-equivalent resource progression; purchase available |
| Base Prestige | 300 | 0 | Gain pending base benefits and unlock new slots as if prestiged; unusable due to Base 7 |
| Splice Upgrades Respec | 400 | 6 | Reset Humanity or Corruption Point upgrades; may disable modules and shard links; same resource as Crew Mastery Respec |
| Splice Rank Upgrades Respec | 100 | 9 | Reset all spliced crew rank points; same resource as Crew Sleeve Respec |

Model static consumable definitions and conditional availability separately from player balances; shared legacy/Titan resource identity rather than duplicate inventories. Time skip should use offline progression rules, not assume identical to active simulation. Respec may invalidate dependent configurations and requires recomputation. Save identifiers, exact refund mechanics and offline progression details not verified in this screenshot. No SQL/application changes.
