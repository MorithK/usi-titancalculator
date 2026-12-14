# Shared PlayerWorkspace calculator architecture

**Decision:** 2026-11-29. **Status:** Accepted target architecture; migration in progress. **Current delivery priority (revised 2026-11-29):** Main application value: Fixtures planning, Reactor bonus modeling, and completion of the independent Crew system, supported by the shared PlayerWorkspace. The Sector Clear Library is shelved, not cancelled. See [Sector Clear Library architecture](sector-clear-library-architecture.md). The diagram and contracts below describe the intended architecture, **not** a claim that all panels have been migrated.

## Non-negotiable product invariant

**Guest and authenticated players use exactly the same calculators, game rules, defaults, controls, and simulated state transitions.** The only functional distinction is that an authenticated player may explicitly load or save *private player state* to Supabase. Guests cannot do so.

Public, read-only game definitions may be fetched from Supabase in either mode. Authentication must not determine which calculation runs, what a checkbox defaults to, how farming regions work, or how purchases are simulated.

Importing a game export and using Core, the spreadsheet's independent **Crew** system, Warp, Synth, Research, Compute, and future calculators must not require login. Authentication enables private cloud persistence, not different mathematics.

## Logical layers

```text
        Game save parser             Public game reference definitions
       (decode/validate)          (safe read-only tables / bundled data)
                 \                             /
                  v                           v
                PlayerWorkspace (canonical local player state)
                 importedBaseline + simulatedState
                   |           ^              |
                   v           |              v
          Shared domain rules, selectors, and workspace actions
         (Core / Crew / Warp / Synth / Research / Compute / ...)
                               |
                               v
         One presentation interface for each calculator domain
           CorePanel | CrewPanel | WarpPanel | SynthPanel | ...
                               |
                   optional explicit load/save
                               v
              Supabase private persistence adapter
                (authenticated players only)
```

This is a **logical dependency model**, not a requirement that every file import one giant context object. UI components should receive stable view models and callbacks; the workspace provides common player state, while domain modules encapsulate their own rules.

### Responsibilities

| Layer | Owns | Does not own |
| --- | --- | --- |
| Game import | Decode, validation, mapping, baseline creation | Player cloud persistence or purchase rules |
| Public reference data | Game definitions, slot types, upgrade pricing, unlock and farming rules | Private user data |
| PlayerWorkspace | Typed `importedBaseline`, `simulatedState`, source metadata, change status | DOM/UI, direct Supabase reads/writes, giant all-in-one calculation functions |
| Domain logic + actions | Pure selectors, costs, affordability, rate/time calculations, immutable state transitions | React presentation, authentication-dependent branches for game rules |
| Panels | Layout, controls, human-readable results, user intent callbacks | Duplicate copies of player balances or game algorithms |
| Persistence adapter | Account-scoped load/save, conflict handling, errors, RLS-safe writes | Independent calculation semantics |
| Clear Library adapter | Independent historical-clear draft, evidence validation, moderated public submission and approved-only browsing | PlayerWorkspace mutation, private progression or raw-save publication |

A core purchase must update the **same** simulated resource balance that Research and Synth consume. Derived values should be calculated from the latest snapshot, not independently saved by each panel.

### Domain boundaries

- **Core**: Fragments, Specimens, Titan components, and **Crew Upgrades under Core**, assembled by `CorePanel.tsx`.
- **Crew**: The separate **Crew spreadsheet tab/system**; it is *not* the Crew Upgrades section within Core.
- **Warp**: Warp state, tether, nodes, Skein and planning.
- **Fleet (bonus-source state, not currently a calculator UI)**: import individual Galaxy completion/progression and artifact upgrade ownership/levels to derive modifiers consumed by other domains. Fleet's observed stats do not imply a separate Fleet simulation; current calculator actions do not feed back into Fleet. See [Fleet mechanics](../Game%20Docs/systems/fleet.md).
- **Synth, Research, Compute**: Independent typed state, rules, actions and UI; dependencies (e.g. production bonuses) flow through shared calculation services and workspace state.
- **Progression / Overview**: Current vs historical sector, variants, clears, region and reintegration boundaries.
- Other systems may be introduced as separate domains. Avoid a monolithic `PlayerWorkspace` implementation: organize its snapshot into typed domain state, preserving compatibility with the current snapshot during migration.

A conceptual future shape (NOT an immediate schema change):

```ts
interface PlayerSnapshot {
  resources: ResourceState;
  progression: ProgressionState;
  core: CoreState;      // Titan + Core Crew upgrades
  crew: CrewState;      // independent Crew spreadsheet system
  warp: WarpState;
  fleet: FleetProgressionState; // Galaxy / artifact bonus sources, no required Fleet UI
  synth: SynthState;
  research: ResearchState;
  compute: ComputeState;
}
```

Keep domain-level actions and pure functions outside the React panel. Do not make domain panels import one another's UI components for game logic.

## Shared rules: acceptance examples

1. **Resource farming:** guest and authenticated `gain_active` use the *same* region/resource rules, not an approximation based on presence of a production rate. The existing database `fragment_gain_active` function is a verification reference: Surface fragment IDs 1,2; Antumbra 1,3; Penumbra 1,4; Umbra 1,2,3,4; non-Fragments active. Consolidate into one shared pure rule for calculations and keep database behaviour consistent.
2. **Titan purchase checkboxes:** initial selection follows active farming resources identically for both modes. Manual checkbox choices survive purchases, component edits and level edits. A farming-region change clears manual overrides and establishes defaults for the *new* region; returning to a previous region must not revive earlier overrides. A different component can be temporarily ineligible without erasing a slot preference unnecessarily.
3. **Simulation:** previewing never deducts resources. Applying a validated purchase updates only `simulatedState` and re-renders all dependent panels; it cannot mutate `importedBaseline`.
4. **Stale previews:** store the snapshot used to compute a preview and reject Apply if it no longer matches the active snapshot. Never report success before the intended update appears in workspace state.
5. **Equipment:** empty utilities remain empty; no invented equipment or transferred levels; slot compatibility, current-run unlock and duplicate utility rules apply identically.
6. **Numeric correctness:** retain decimal-safe strings / precise decimal calculations and existing cost/corruption-cap behaviour in all modes.
7. **Private access:** unauthenticated activity never reads or writes private player tables or invokes authenticated purchase/save RPCs.

## Current implementation and migration hazards (as of 2026-11-29)

- `src/context/WorkspaceContext.tsx` and `src/lib/workspace/playerWorkspace.ts` provide an in-memory workspace with independent baseline/simulated snapshots, import, reset and immutable updates.
- `src/components/CorePanel.tsx` is the **authenticated-only** compositor today; it assembles `ResourcePanel`, `TitanComponentsPanel` and `CrewUpgradesPanel` using `usePlayerResources`.
- `src/components/GuestPurchasePanel.tsx` is a **temporary migration/test harness**, not an intended second Core implementation. It currently owns guest resource UI, farming selection, purchase previews, apply/validation state and wiring to `TitanComponentsPanel`. Retire it after extracting reusable workspace actions and moving the UI to shared Core.
- `TitanComponentsPanel.tsx` has partial workspace view-model and callbacks but still contains mode-specific branches. Refactor toward one calculation/selection path; do not keep separate guest business rules.
- `src/App.tsx` still routes guests to `GuestPurchasePanel` and authenticated players to `CorePanel`. Both should eventually use the same CorePanel. Don't change routes before shared Core parity is tested.
- `usePlayerResources`, `ResourcePanel` and `CrewUpgradesPanel` still have authenticated data/persistence coupling. Extract shared resource presentation/logic and workspace actions before switching authenticated flows.
- `src/components/SaveImportPanel.tsx` currently supports guest imports and a separate authenticated cloud import path. Long term, importing sets a local baseline in both modes; saving to the cloud is a separate explicit operation.
- A React hook must not be invoked conditionally by auth mode. Put loading in source adapters/boundaries and pass the same view models/actions into shared panels. Avoid duplicating calculator components as a workaround.
- Preserve working authenticated behaviour as a regression baseline while migrating, rather than replacing it in one risky pass.

## Current delivery priority: practical main-app calculators

**Decision revision, 2026-11-29:** Shelve new Sector Clear Library implementation and resume the main calculator. The next feature priorities are **Fixtures**, **Reactor bonuses**, then **completion of the standalone Crew system**, with shared state integration carried out incrementally. This replaces the previous Clear Library-first delivery priority; the library's design and CLEAR issues are retained for later.

Prioritize a **working useful vertical slice** for each feature rather than demanding complete formulas for all game systems first:

1. **Fixtures (part of Synth):** import each actual fixture and level; separately map **Fixture Creation Speed** (not normal Synth Speed); implement next-level and time-to-target forecasts using verified per-fixture time/cap rules and source modifiers; export resulting stat modifiers when verified. Missing formula or progress remains unknown rather than fabricated.
2. **Reactor:** import relevant Void Power, generation/storage, powercells, boosts, overdrive, loops and Massive Reactor state as verified from saves; model active-vs-unlocked effects; calculate verified bonuses and expose source-attributed outputs to Synth, Warp, Titan Battle, Compute, Fixtures, etc. Avoid treating the current observed stat breakdown as a universal formula.
3. **Independent Crew:** import and model eight specialists, active assignments/training, XP and ranks, skill allocations, mastery, humanity/corruption and splicing. Start with a functional overview and planning improvements, then verified rank/XP forecasts and cross-domain modifiers. Keep this separate from Crew Upgrades housed under Core.

**Required first implementation gate:** complete the common workspace calculation path and shared Core integration **before launching new Fixtures/Reactor/Crew panels**. In order: ARCH-4 canonical transitions, ARCH-18 pure Core controllers, ARCH-6 shared resource rules, ARCH-7 + ARCH-8 one Core UI with Core Crew Upgrades, ARCH-11 shared guest/auth routing, and ARCH-5 local-first import decoupling. Verify parity and protect the existing authenticated workflow before removing the temporary `GuestPurchasePanel`. Full account cloud-save features can follow afterward.

**Enabling architecture for each new domain:** extend canonical `PlayerSnapshot` domain by domain, add pure read/extract/derive/update functions with tests, keep guest and authenticated behavior identical, and place React panels over the same view models. Do not implement a guest-only Fixtures/Reactor/Crew branch or require cloud persistence for calculation. Reuse public definitions and the existing decoder; save import sets the baseline, and simulation changes only working state.

**Fixture-specific required question:** 'If I switch to Fixtures right now, at what speed will they complete?' This is a **what-if focus-switch preview**, distinct from current imported Fixture Creation Speed and from time-to-next or time-to-max. Build a pure selector using the same workspace snapshot and verified modifiers to compute effective Fixture Creation Speed under the *proposed* focus, report expected progress/time at that speed, and show changed active/conditional bonus sources. Preview must not mutate `simulatedState`; committing the focus change, if supported, must use a shared workspace action. Do not substitute normal Synth Speed for Fixture Creation Speed or assume all saved effects are active.

**Scope control:** maintain public/private data boundaries, avoid premature monolithic modifier engines, and use actual save evidence plus bonus snapshots to verify formulas before enabling predictive math.

The [Sector Clear Library design](sector-clear-library-architecture.md) is retained as deferred work. No code or database changes are implied by this priority revision.

## Implementation plan (TypeScript/React changes performed manually by project owner)

### Shared-foundation work (incremental alongside new calculators)
1. Characterize existing authenticated defaults, reference SQL (including farming activity), precision, selection retention and purchases; create pure shared rules with tests.
2. Extract guest purchase/equipment/region handlers from `GuestPurchasePanel` into reusable domain actions/controllers; avoid moving the 700+ line file wholesale into CorePanel.
3. Move Core resources and Titan view models/commands to the shared workspace interface. Migrate Core Crew Upgrades, maintaining distinct semantics from the spreadsheet's separate Crew system.
4. Rewire `CorePanel` as one compositor for both modes; render it from `App` for guests and signed-in players. Run guest/auth regression checks before deleting `GuestPurchasePanel`.
5. Remove remaining guest-only calculation defaults, duplicate UI and mode-specific purchase implementations. Keep the same farming-region selector location and checkbox semantics for both modes.

### Additional calculator domains and broader convergence
6. Extend typed workspace state and pure domain modules incrementally for **Crew (separate spreadsheet tab)**, Warp, Synth, Research and Compute. Track Fleet Galaxy completion and artifact upgrades as a cross-domain **bonus source**, without assuming a Fleet calculator interface. Add panels that read from shared view models/actions. Account for cross-system bonuses and resource interactions.
7. Move Overview/progression/veil state to workspace selectors. Preserve run-specific vs historical progression and reintegration rules.

### Later: optional cloud persistence and product completeness
8. Adapt authenticated restore/import to initialize the same workspace used by guests. Separate explicit account-scoped cloud saving from local simulation; provide conflict resolution and no silent overwrite at sign-in.
9. Protect guest work with honest unsaved-change warnings; evaluate optional local persistence deliberately.
10. Audit anonymous reference reads, player RLS and RPCs, perform cross-domain parity and cloud round-trip tests.
11. When the Clear Library is resumed, integrate its independent workflow with shared application navigation. Preserve server-side validation, abuse controls, approved-only public reads and minimal whitelisted report fields; never publish raw game exports implicitly.

This is an incremental migration order, not a promise that existing unfinished domains already operate locally.

## Regression checklist

- Guest and signed-in players given the same snapshot/reference definitions produce the same selected upgrades, purchase costs, affordability, derived rates and post-purchase balances.
- Surface/Antumbra/Penumbra/Umbra farming changes recompute defaults, reset manual overrides (including switch-back) and leave imported baseline untouched.
- Explicit choices persist across purchases, component changes, preview close and level edits.
- A purchase in one domain updates resources displayed by every other domain immediately; stale previews are rejected.
- Initial Sector 151 imports may have five Titan slots equipped and two empty utilities; pre-Titan Rumina tether is valid.
- Guest use generates no private player-table queries or writes; signed-in cloud save/restore obeys RLS, one-save-per-user policy and conflict warnings.
- Guest work is not silently replaced when signing in; refresh warnings reflect whether state is only in memory.
- The separate Crew spreadsheet system is not collapsed into Core Crew Upgrades.
- Fleet Galaxy progression and artifact-upgrade modifiers can be imported and applied to other domains without an independent Fleet simulator.
- Prior authenticated UI behaviour remains intact until explicit parity tests succeed.

## Related work tracking

MewBoard **USI-Titan Calculator / Platform Architecture** is the implementation tracker. Existing issues retain their history; new shared-Core and domain-state work items are linked through this document. Track completion based on tested acceptance, not just rendered UI.

**This document is architecture guidance only. It does not modify application code or Supabase SQL.**


## Save History and private player notes (2026-12-14)

Product direction: prioritize a usable current-state view and feedback from early users before expanding simulation/optimization. At the player's request, implementation changes may be made directly for the current delivery work.

- Save History is collapsed by default, with a count, one newest-first selector, selected metadata beneath, and notes beside it (stacked on narrow screens). Archive strings are loaded only by the explicit Load for Preview action; selection does not alter the active workspace or cloud save.
- Fetch archive metadata in pages, excluding the raw export string. Retain selected record across refresh when present; otherwise select the newest available archive.
- Optional player_notes (nullable text, 2000 characters) lives on player_save_history, not player_saves. Existing archives have null notes. Authenticated users can edit or explicitly clear the notes on their own archive. RLS and restricted column grants retain ownership; guest imports do not access private history.
- Migration add_private_save_history_notes adds the column/check, grants UPDATE on that column only, and introduces SECURITY INVOKER import_player_snapshot_with_notes. The new RPC delegates to the existing Crew-aware transactional importer and updates notes by returned history_id and auth.uid() within the same transaction. Legacy RPCs remain unchanged. An identical export reuses its archive; a nonblank submitted note updates it, while an empty note preserves the existing description. Edit Notes in history explicitly clears it if desired.
- Archived name/notes are restored with the export text; a new import clears stale archived metadata, successful apply and Clear reset the draft. Loading an archived export disables import controls to avoid conflicting decode/apply actions.
- Database readback: 18 pre-existing archives retained; zero notes populated by migration. Guest SELECT/RPC execution denied; authenticated note update and new RPC granted. Rollback-only unrelated-account RLS check passed. Live browser import/reload and mobile layout review remain to be performed.

- Follow-up UI refinement: notes edit, save and cancel use accessible pencil, floppy-disk and X icon buttons in the upper-right notes header. Editing uses a lighter slate background and cyan border; archive actions are disabled during editing. Persistence and permissions unchanged.

- Save History sector display uses the archived export's actual Veil region and BattleArea numeric sector/variant (S/A/P/U + number + optional A/B). Because older archive metadata does not contain region, the selected archive is decoded locally when history is expanded; only the derived label is cached. The explicit Load for Preview action is still required to populate the import field. No inference from editable save names, no database schema changes, and no archive writes. Incompatible archives display Unknown.

- Pages deployment reliability (2026-12-14): run 49328820267 successfully built but failed to deploy because two artifacts shared the default github-pages name. Workflow now assigns github-pages-${{ github.run_id }}-${{ github.run_attempt }} to both upload name and deployment artifact_name, isolating reruns. Existing concurrency and action pins retained; no app or database changes. A new push starts a clean run; do not rerun the obsolete failed workflow definition. This mitigates cross-attempt collisions, not duplicate uploads within a single attempt.

## Header account access (2026-12-14)
Guest login now lives in AppShell as a Base UI Popover anchored beside Guest Workspace, mirroring the authenticated logout location. The existing PlayerLogin component is a compact email/password form supplied by App, with pending/error states and duplicate-submit protection. Successful authentication clears the password; the existing auth subscription and explicit cloud-load workflow remain unchanged. Overview displays guest workspace status instead of an embedded login page. No database, authentication provider, or dependency changes.

## Automatic cloud restoration and manual resource edits (2026-12-14)
Authenticated sessions automatically restore the saved cloud workspace when none is loaded. The stable provider loadSnapshot action supports onlyIfEmpty, checking the actual current workspace atomically. Existing guest imports and simulations remain untouched; manual Reload Cloud Workspace retains the replacement confirmation. Failed or incomplete cloud loads show an error and allow retry/import. Core Fragments and Specimens have shared pencil/save/cancel editing for amount and gain per second, accepting Decimal-compatible scientific notation. Blank rate means unavailable, zero means known zero. Edits settle the previous timed checkpoint at the old rate and apply only explicitly edited fields; static imported snapshots remain static. Regional production rules, original raw rate, imported baseline and purchase ledger are preserved. Rate changes are included in Simulation Changes and Reset Simulation. No Supabase writes or schema changes. Cloud restore still uses existing adapter coverage, including its known missing individual spliced Crew state. Regression cases added for precise values, invalid inputs, timed/region/static behavior and rate-only differences.

- Resource editing refinement: initial amount/rate drafts use two-decimal scientific notation (zero displayed as 0); only changed draft values are applied, preserving original precision for untouched fields. Inactive regional fragments display Last known rate, but accrue nothing until active. Authenticated imports send null for missing/zero inactive fragment rates, relying on existing import_player_resources COALESCE preservation; positive measurements and active zero rates remain authoritative. Guest reimports fall back to the preceding imported baseline for inactive fragments, not discarded scenario edits. Import page region changes now use the same checkpoint action as Core. No database migration; prior rates already overwritten with zero are not reconstructed from archive history.

- Crew/Compute/Reactor table refinement: six columns, Level contains the same native numeric stepper styling as Titan, retaining additional affordable-level indicator. Removed separate Action column; adjusted group and specimen detail row spans. Specimen cost icons use white silhouette filter matching resource rows. Manual edits retain existing workspace-only override semantics (no deductions); actual purchases remain explicit preview/apply operations. Locked rows cannot be edited.

- Both Core upgrade tables share a Buy header checkbox. None/partial selection selects all eligible upgrades, all selected clears the table; mixed state is indicated. Locked/maxed upgrades and empty Titan slots are excluded. Bulk changes invalidate purchase previews and retain existing region-scoped selection semantics. Crew/Compute/Reactor headers match Titan (Buy, Cost). No resource deductions occur until explicit purchase application.

## Core workspace save (2026-12-14)
Both Core panel headers have a single authenticated Save control; Titan row saves and their column are removed. Either button saves the shared Core checkpoint, not merely its own rows: all nine Fragment/Specimen balances and rates, farming region, all seven Titan slots (explicit null optional utilities), and resource-funded Crew/Compute/Reactor levels. Manual edits do not buy levels; explicit applied simulated purchases include their resource deductions. The SECURITY INVOKER save_core_workspace RPC locks the player's save row, validates revision, resource payload, equipment compatibility and complete upgrade list, writes atomically and bumps save_revision once. SQL recorded in [save-core-workspace.sql](save-core-workspace.sql). Authenticated ownership policies unchanged; anon execution denied. Cloud restore checks revision before and after reading the snapshot. A cloud baseline owned by the current account is required; guest-only imports must first be imported into the account or replaced by an explicit cloud load. Blank/unknown resource rates cannot be persisted by the existing nonnullable schema; enter a known rate (including zero) before saving. Both buttons and Core inputs are disabled during writes through the shared write guard. On success rebase persisted Core fields and clear the Core purchase ledger; leave other system data and original archived exports untouched. No writes to real game saves. Rollback-only authenticated transaction check passed (revision advances once, stale revision rejected), with no persisted test changes. Browser signed-in save/reload, failure and reset smoke tests remain pending.

- Resource editor keyboard refinement: Enter in either field uses the same commit handler as the row Save icon. Unchanged drafts (including numerically equivalent notation) close without invoking a workspace update, preserving exact balances and rates. Invalid entries remain open with validation feedback. Core cloud persistence still requires an explicit panel Save.

## Spliced Crew cloud restoration (2026-12-14)
Previously individual Spliced Crew members were extracted on import but omitted from the authenticated RPC and restored as null after refresh. The new migration and import_player_snapshot_with_crew wrapper persist the four-member normalized snapshot in player_crew_state.spliced_crew, tagged with the permanent Crew import timestamp, within the existing atomic import/notes transaction. Existing RLS ownership and legacy RPCs retained; anonymous execution denied. A timestamp mismatch after a legacy import invalidates the stored individual snapshot. Cloud restore validates the normalized JSON, including integer levels and decimal strings, before exposing it in PlayerWorkspace. For older imports without a stored snapshot, a unique own-account archive created within 30 seconds before the last permanent Crew import is decoded locally; permanent point state and actual current sector/region must match. No full re-import, database write or replacement of Core changes occurs on recovery. A historical re-import with reused archive timestamp, missing/deleted archive, invalid snapshot or ambiguous match may require an explicit re-import. This is a conservative recovery heuristic, not proof of archive identity; new imports use atomic persisted state instead. Core saves do not alter Crew snapshot or its import timestamp. Existing panel remains read-only. The DB census found one existing Crew state with a matching archive timing; full browser decode and display have not yet been verified. Anonymous privilege and unrelated-account rollback checks passed. Four regression tests added.

## Direct archived save restore (2026-12-14)
Save History offers Load to Workspace beside Load for Preview. The new prepareGameImport helper shares decoding, Titan stage validation, reference mapping and all supported extractors between manual preview and direct restore. Direct restore skips private comparison queries and the preview UI, but not validation. It uses the existing authenticated transactional import and subsequent cloud refresh, with explicit replacement confirmation even when the workspace is clean, and an account identity check before writing. Existing archive deduplication reuses the original export; direct restore omits player notes from the payload so archived metadata stays unchanged. Import drafts are cleared only after the database import succeeds. A cloud refresh failure is reported separately from a database failure. Removed the zero-comparison-changes apply guard because Crew-only changes and identical historical restores can be valid. No new database migration. Browser testing pending.
