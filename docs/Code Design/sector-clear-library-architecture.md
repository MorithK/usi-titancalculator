# Sector Clear Library architecture and delivery plan

**Decision:** 2026-11-29. **Status:** Approved architectural direction; implementation pending. **Priority:** Next vertical / MVP ahead of continued shared-Core calculator migration.

## Goal and non-goals

Provide a **login-free community library** of contributed Unnamed Space Idle sector-clear configurations. Anyone can browse reviewed reports; anyone can submit a historical-clear report without creating an account, subject to abuse controls and moderation.

- **MVP:** pick clear, guide historical checkpoint selection, decode locally, validate clear evidence, show preview with provenance, submit safely for review, moderate, then browse approved reports.
- **After MVP:** detailed cross-report comparisons, advanced recommendations, secure contributor correction/self-service and broader system analysis.
- **Not MVP:** completing all calculator domains, automatically reproducing every in-game stat formula, a public upload/archive of raw save strings, automatic proof of player attestation, or direct anonymous writes into approved public records.

The Clear Library has **no dependency on completing CorePanel convergence**, Warp planner or full PlayerWorkspace integration. Reuse low-level parsing and public references, but keep clear-report lifecycle and pending changes outside calculator simulation state.

## Architecture / trust boundaries

```text
      AppShell -> Clear Library route (guest or signed-in)
              /                             \
       Public browse                      Report submission
              |                                 |
  approved-report read model       local decoder + references
              |                                 |
   approved-only public view       normalized ClearDraft in memory
              |                          validation + preview
              |                                 |
              |                      controlled public endpoint
              |                       (rate limit, anti-abuse,
              |                       allowlist, size limits)
              |                                 |
              |                         pending report store
              |                                 |
              |                         moderator workflow
              |                         approve / reject
              |                                 |
              +----------- published approved-only report
```

**Separate these three concepts:**

1. `PlayerWorkspace`: the player's private/imported game state and simulator, with `importedBaseline` vs `simulatedState`; optional authenticated cloud persistence.
2. `SectorClearDraft`: transient report preparation, evidence, optional manual edits, provenance, consent and validation; **never** a workspace import. Use pure extractors from the common game-save decoder instead of a second decoder.
3. `SectorClearReport`: server-side moderated submission and public approved projection. A report describes a **historical clear event**; it is **not** a live player save or a purchase simulation.

A user may inspect and submit a historical save while retaining their existing imported workspace, farming region, purchases and authentication session unchanged.

## Reuse and isolation

| Reuse from current code | Clear-specific work |
| --- | --- |
| Save decode, size/format/version checks, public reference mapping | Sector clear event extraction and per-field provenance |
| Region/sector/variant ID normalization | Claim verification and conflicting evidence findings |
| Normalization of Core, Warp, Crew etc for display | Privacy-safe report allowlist + schema version |
| Shared UI/navigation components | Clear flow, preview, moderation and browse panels |
| Public definitions safely available to anon | Publishable approved-only read model |

Do not call `importPlayerSnapshot`, update `WorkspaceContext`, or invoke account save RPCs from report submission. Avoid reusing `SaveImportPanel` *as a whole* if it carries calculator import side effects; reuse its pure decoder and data extraction services.

## Evidence model

Separate **claim**, **observed evidence** and **provenance**:

- Requested sector, region, optional sector variant, game/compatibility version.
- Normalized claimed clear event and a verified/uncertain/conflicting assessment with machine-readable reasons.
- Individual fields with provenance: extracted, user-entered/modified, unknown, or not applicable. Unknown is not zero; edits do not become verified evidence.
- Optional attribution/display name, sanitized free-text strategy, consent acknowledgements and dates: checkpoint filename/date if supplied, export timestamp, submitted timestamp. A checkpoint filename is user-supplied metadata, not proof.
- Versioned allowlisted build snapshot for Core/Titan, Warp, separate Crew, Synth/Research/Compute, progression, and other **actually available** details. Do not demand unfinished calculator domain models or invent missing values. Preserve precise scientific strings; do not coerce giant numbers to JS floats.
- Distinguish metrics with different meanings (e.g. shields vs different damage measurements). Do not compare unlike statistics as equivalent.

### Validation and checkpoints

A clear of **sector N** ordinarily produces a saved checkpoint starting `Sector<N+1>_Reached_` (example: Surface 165 -> `Sector166_Reached_`). This helps locate a file but does **not** itself verify region, variant or clear. Validate against region-specific cleared-sector history (including A/B and Veil transitions) and corroborating progression data, rather than `highest_sector` alone.

Player walkthrough must state:
1. Back up currently active game save before loading a historical checkpoint.
2. Enable **Settings -> General -> No Offline Progress BEFORE loading** an older save.
3. Locate the SectorSaves checkpoint, usually sorted newest-first, then export the loaded checkpoint.
4. Paste into library's independent import and review a report preview.
5. Tell users the filename's original checkpoint date and the current export timestamp are **different clocks**. Checkbox attestation of No Offline Progress is player-confirmed, not technically proven.
6. Show uncertainty and request correction/review for incomplete or conflicting claims instead of silently declaring a clear verified.

Reference: [historical clear submission guide](../Game%20Docs/reference-saves/clear-library-submission-instructions.md).

## Storage and security design (proposed, NOT deployed)

Prefer a small set of explicitly separate storage concerns:
- **Private pending/moderation records:** unique ID, schema version, claim tuple, validated allowlisted normalized report payload, contributor attribution/notes with privacy limits, evidence summary, status (`pending`, `approved`, `rejected`), server timestamps, moderator ID/reason, duplicate/review fingerprint. An optional revision/evidence table records audit events and corrections.
- **Public approved projection:** public IDs, sector/region/variant, version/date labels, publishable stats and provenance, attribution/notes that passed moderation. Prefer a separate approved-only view or table/API response with only publishable columns; never expose pending review metadata, contact details, edit tokens or raw save.
- **No raw private game-save archive for MVP**: decode locally and submit only allowlisted extracted fields. If temporary raw evidence is later required, treat as a separate opt-in storage/privacy decision with retention/deletion policy, not an automatic consequence of submitting.

**Security:** browser uses public anon key only. No embedded service-role key. Guests do not receive direct anon `INSERT` on public report tables or mutable report rows. A controlled server-side endpoint / Supabase Edge Function validates schema, bytes, field lengths, allowed versions, and rate/bot protections, then inserts **pending only** under server permissions. Supabase RLS must deny pending reads, unauthorized edits, and direct promotion/approval from anon/public roles. Moderator access must be separately authorized and audited. Avoid leaking claimant IPs or other personal data in public output. Exact rate limits / anti-bot provider and optional anonymous correction-token workflow require a reviewed implementation design.

**Public browsing:** read only approved projection, use stable cursor/keyset pagination and constrained filter queries; no login dependency. Indexed searchable identifiers include sector, region, variant, game version and review/publish date. Public attribution is opt-in.

**Moderation:** review evidence assessment and uncertain/missing fields, resolve duplicates, approve/reject with reasons, allow takedown/correction. The word 'verified' must indicate what *was actually verified* (e.g. sector clear in save), not that an entire gameplay build or historical source is independently proven.

## Recommended MVP sequence

**Stage 0: architecture contracts and test data**
1. Agree versioned `ClearDraft`/allowlist/provenance schema, clear-event validator and disclosure/consent requirements. Document Surface and Veil variants and known checkpoint evidence.
2. Choose approved-only read model, secure pending schema, server submission and moderation authorization. Review SQL/RLS before deploying.
3. Prepare deterministic, non-published regression fixtures from permissioned example reports and sector 151–155/165 checkpoint examples.

**Stage 1: read-only library path (safe to develop before submissions)**
4. Build public approved-only query/read endpoint, library landing page/filter/detail and guest navigation, with empty state. Can initially run against review-approved fixtures, not fabricated community reports.
5. Security-test that anon sees no pending/private rows.

**Stage 2: reports intake and review**
6. Implement independent ClearDraft decoder/preview with claimant selections and source provenance; no `PlayerWorkspace` mutation.
7. Implement controlled submission endpoint with abuse controls and idempotent duplicate mitigation; pending only.
8. Implement moderator queue and approve/reject/publish workflow, then test end-to-end with opted-in fixtures.

**Stage 3: follow-on**
9. Expand system-specific report tabs, comparisons, community contributions and corrections/revisions after baseline library reliability is demonstrated.

The stages can overlap, but **do not publicly accept reports before moderation and abuse controls are operational**.

## Verified paired-save regression: Umbra 167A (2026-11-29)

**Evidence:** owner provided private export strings taken immediately before 167A boss and after the clear, with matching game version `0.90.0.8` / compatibility `41`. Both exports decoded as 3,258 newline-delimited records; 203 leaf values differed. **Raw save strings are private and must not be checked into GitHub or published as library reports without explicit consent.** This section preserves only derived findings.

| Evidence | Pre-boss export | Post-boss export |
| --- | --- | --- |
| Current sector ID | `onehundred_sixtyseven_a` | `onehundred_sixtyeight` |
| `VeilController.highest_sector_this_reinforce` | `[167,167,167,167]` | `[168,168,168,168]` |
| `VeilController.sectors_cleared_this_run` | 167A absent from regional cleared lists | `onehundred_sixtyseven_a` appended to all four lists |
| `PlayerInfo.cores[4].stats[0].max_shields` | `4.577230687729901e21` | `6.04194450780347e21` |
| `PlayerInfo.cores[3].stats[0].damage` | `3.2144457019693754e21` | `4.243068326599576e21` |
| Player-reported displayed Titan Array Damage | `1.13e22` | `1.49e22` |
| Export timestamp difference | | 105.977 seconds |

Both saved Core damage and max-shield values increase by **exactly ×1.32** upon clearing 167A, despite no detected Titan component replacement. Saved Veil upgrade `amount_purchased` changes coincide, including `VSACTitanDamage` 17→18, `VSPCTitanShields` 17→18, `VSUCTitanBattle` 17→18, plus other Veil upgrades. These are **correlated** observations, not proof of the individual multiplier formula. Automatic progress changes should be investigated before reconstructing bonuses. **Confirmed owner mapping (2026-11-29):** `VS` = Veil Shift; `AC` = Antumbra Clear, `PC` = Penumbra Clear, `UC` = Umbra Clear. `VSACTitanDamage` contributes Titan Damage, `VSPCTitanShields` contributes Titan Shields, and `VSUCTitanBattle` contributes Titan Battle. At depth 18 / sector 168, the owner observed ×5.5599, ×5.5599 and ×26.6233, respectively. The game states per-depth formulas: Antumbra Titan Damage `1.1 ^ antumbraDepth`; Penumbra Titan Shields `1.1 ^ penumbraDepth`; Umbra Titan Battle `1.2 ^ umbraDepth`. At depth 18, these give ×5.5599 / ×5.5599 / ×26.6233. If the Titan Battle modifier affects both damage and shields, the observed 17→18 progression predicts `1.1 × 1.2 = 1.32` for each, **exactly matching the recorded saved Core stat changes**. This supports a narrowly scoped normalization for this checkpoint, not automatic undoing of every post-clear bonus or the separately displayed Titan Array damage metric.

**Critical discovery:** the decoded game save contains **effective calculated Core stats**, not only levels. The pre-boss `max_shields` exactly matches the owner's displayed `4.58e21` after rounding. However, the saved Titan Array `stats[0].damage` is **not equal** to the owner's displayed Titan Array Damage, suggesting an additional metric or modifier that must be mapped; do not conflate Titan Array base weapon damage and displayed Kinetic Shot/Array damage.

### Consequences for report design

1. Prefer a **pre-boss** save for pre-clear winning-build statistics when voluntarily available. A standard automatic `Sector<N+1>_Reached_` checkpoint **cannot** be assumed to preserve pre-clear effective stats.
2. A **post-clear** checkpoint reliably corroborates the clear here, but its stats reflect post-clear rewards. Label such effective values **post-clear checkpoint** until a verified undo/normalization exists; **never silently reverse the 32% for arbitrary sectors**.
3. A single pre-boss save may not prove that the player subsequently won; support an optional **two-snapshot report** (pre-boss stats + post-clear proof). If only a checkpoint is submitted, preserve its authenticity and label post-clear stats rather than presenting as pre-boss.
4. Investigate saved effective Core stat paths and separate displayed Kinetic Shot/Array metric extraction; this may remove manual stat entry without building full calculators.
5. Historical saves may change progression and other values automatically, including Veil, Crew growth, Synth progress, resources and timers. Do not infer the exact winning configuration from all post-clear fields.
6. Store `stat_observation_phase` per statistic/report section, e.g. `pre_clear`, `post_clear`, or `unknown`, and explicit save timestamps / claim-evidence links. Do not label pre-boss snapshots as verified clears in isolation.

### Regional progression boundary and content version

For the source owner's **post-reintegration** run, sectors **151–168** were **merged Umbra**: the 167A clear raised Antumbra, Penumbra and Umbra depth counters together. At **169**, the player returns to distinct **Surface / Antumbra / Penumbra** regions, and depth counters need not move together. No additional Umbra clear-depth or reintegration bonus is currently available to this player until further content. Do **not** generalize the observed ×1.32 correction past this merged transition or assume it holds in all save versions.

The player reports **sector 173 as EOC** for the current game update. Players can continue improving and maxing other systems after reaching EOC, so report extraction must preserve additional progression and effective stats independently of the highest currently supported sector. Store game version alongside EOC-related labels; avoid hardcoding 173 as a permanent global limit.

The Clear Library must capture whether the snapshot is from a merged Umbra phase or separated-region phase. More importantly, validation should use the actual cleared-sector identifiers in the save rather than extrapolating region-specific clears from sector number alone. A pre/post checkpoint comparison is the reference for whether effective battle bonuses changed at the clear.

## MVP definition of done

- Fresh guest browser can open library and browse approved reports without authentication or private DB access.
- Guest can prepare a clear from a checkpoint, preview claimed/evidenced/missing fields, and submit a minimal allowlisted report without modifying any PlayerWorkspace.
- Surface 165 checkpoint `Sector166_Reached_` is correctly explained; filename alone cannot verify A/B and Veil claims.
- Unverifiable claims remain flagged, not presented as confirmed fact; unknown != zero; large scientific values retain fidelity.
- Endpoint enforces input limits, rate/bot controls, server-side validation, pending-only insert, safe duplicate handling.
- Only authorized moderators can promote reports; public reads return **approved-only** columns and content.
- Raw saves, personal account/player identifiers, edit secrets and nonconsensual attribution never appear in public reads.
- Both guests and signed-in users use the same library UI and submission rules.
- A rejected report is not visible publicly; deletion/takedown/correction has an audit path.

## Project implications

- **CLEAR project** is now the priority delivery workstream; **ARCH** provides only enabling public/private boundaries and secure reference access.
- Leave shared Core refactor issues open but lower their immediate scheduling priority. Do not force completion of ARCH-18 / COR-1 before implementing Clear Library.
- Avoid a second save decoder and avoid inventing cross-calculator state dependencies merely because the report can display 13 game bonus categories.
- No Supabase SQL, RLS, Edge Function or React/TypeScript deployment is implied by this design document. Each requires implementation and testing.
