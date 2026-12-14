# Experimental Calculator Lab

Branch: `experiment/calculator-lab`. This is a design prototype, not a production deployment or a replacement for the shared PlayerWorkspace. Existing Core, Crew and Warp panels are unchanged. The new Synth and Simulation entries open the Lab. Both account modes use the same calculator rules.

## Run locally
```bash
git fetch origin
git switch -c experiment/calculator-lab --track origin/experiment/calculator-lab
npm ci
npm run dev
```
Open the Vite URL with the configured base path and `?lab=1` (normally http://localhost:5173/usi-titancalculator/?lab=1). The standalone route does not initialize the normal application's Supabase client. To use the normal application route, retain the existing local Vite Supabase configuration. If the local branch already exists, use `git switch experiment/calculator-lab` instead.

## Design boundaries

- 15 panels: focus comparison, resource goals, grouped-stat reconciliation, direct Synth, dependency work, final-ingredient mastery, module costs/effects, row-four fixtures, Strata nodes, Growth, Powercells, Veil, XV shards, Crew rank effects, Research goals.
- Existing formula evidence remains in Game Docs. Pure calculation engine under src/lib/calculatorLab, React view under src/components/calculatorLab. Inputs and assumptions are visible; results are live. Form state is local, not committed to PlayerWorkspace.
- Local decoder reuses the existing save parser; mapped recipe costs/stock, fixture levels/progress, module levels, reactor loops/order, active Strata/Expertise and selected regional state can prefill supported inputs. Other rates and coefficients are manual. No raw save, new database records or private configuration are committed.
- Supabase remains authoritative for persistent player and game reference data. Lab formula constants and editable examples are experimental implementation inputs pending registry integration, not a separate canonical catalog.
- Material dependency planner shares stock and explicit infinite flags, blocks unavailable recipes, and estimates fixed-mastery work. It is not Smart Craft scheduling or automatic unlock simulation. Final-ingredient mastery model is restricted to T19 Veil Refractor/Gravity Plate. Time estimates exclude production dependencies unless explicitly modeled.
- Compute complexity offset, shard acquisition rate, Powercell generalization, module tier transitions, coupled loadout changes and complete focus optimization retain their documented uncertainties. Research and resource goals use supplied effective rates rather than inferring missing game rules. Number-based approximations are used for most values; exact Strata integer cost uses BigInt. Migrate production arithmetic to the existing Decimal convention.
- The branch-only Actions workflow runs tests and build without Pages deployment, using a nonfunctional test-only Supabase URL/key. Do not manually run the existing Pages deployment workflow on the experiment branch.
- Next steps: review UX and missing reference/effect mappings; add verified import adapters and a shared scenario state; implement reference-backed calculator modules and cross-system stat resolution; validate scheduler and exact time estimates; adopt production numeric precision; run browser/manual save integration tests before any merge.
