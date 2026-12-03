# Kingdom Sheet (Pathfinder 2e Kingmaker)

An opt-in per-state "character sheet" that runs the Kingmaker kingdom rules on top of FMG's own data. Opened from the **States editor**: a pencil icon (`icon-pencil`) sits immediately to the left of the row's notes icon; states without a sheet show it dimmed (`inactive`).

- Rules reference: [kingmaker-kingdom-rules.md](../plans/kingmaker-kingdom-rules.md) (+ activities, settlements/structures, events docs)
- Design & roadmap: [kingdom-sheet.md](../plans/kingdom-sheet.md)
- Warfare (Appendix 3) is intentionally out of scope.

## UI

The dialog mirrors the burg-organizations-editor conventions (`dialogTabs`/`tabBtn`, `.ksTable`, `.ksCard`, scoped styles, scrolling panels):

- **Entry:** pencil icon in the States editor row, immediately left of the notes icon; dimmed when the state has no sheet.
- **Creation:** a single bar — kingdom name (prefilled) on the left, **Found Kingdom** on the right. Charter, government, heartland and reputation seed from the map and stay editable in the Overview selects; abilities follow the selections.
- **Overview:** justified identity row (Charter / Government / Heartland / Reputation selects — abilities recompute, the government feat swaps on government change); a row with the editable **Unrest** (with its status penalty) and **Fame/Infamy** points; a two-card row (**Ability scores & Ruins** — each ability aligned with its opposed Ruin, with points/threshold/penalty inputs — | **Personnel**); an **Income per turn** table with editable Stock (RP and Commodity inputs; storage is shown as a guide, not a hard cap) beside Per turn / Potential / Storage columns; the Kingdom skills table (untrained/trained rank selects enforcing the trained cap); and the Kingdom feats table (add/remove with eligibility checks). Tables use the states-editor formation with fixed column tracks.
- **Territory:** province table — terrain + Rough Terrain RP cost, water, derived feature, cleared flag, commodity deposits with their yield (`Lumber ×2` on a Resource, otherwise ×1; food shows as farmland), and an improvements editor (free add/remove chips for Farmland, Work Site, Roads, Fortified, Cleared, River). Hovering a row outlines that province on the map (`highlightElement`).
- **Turn** — a **guide and projection**, not a state machine: it shows what a turn would change (RP and Resource Dice, per-commodity income vs storage, Consumption and Food left, Unrest incl. Overcrowded, suggested activity counts, event DC/chance and the XP projection). **Apply XP projection** and **Advance turn counter** are optional; advancing only increments the turn and clears per-turn flags. A collapsible **Activities (GM)** section rolls any activity without limits, and the turn log stays visible.
- **Events** — trigger a specific event or roll one on the d% table; resolve it with **Random roll**, **Pass** or **Fail** (Pass/Fail applies the success/failure outcome without rolling). Continuous events persist until a critical success or GM end. The event reference is a collapsed accordion.
- **Settlements:** burg table — name ★ capital, type, population, Consumption, growth gate, and a pencil column that opens the **Settlement Editor** for that burg. See below.
- **Footer:** "Sync from map" re-derives territory/relations; "Remove sheet" (confirm) deletes the sheet.

## Settlement Editor

A separate dialog (`Controllers.SettlementEditor`, `DIALOG_ID = "settlementEditorDialog"`), feature-rich and opened from three places:

1. the pencil column in the Kingdom Sheet's **Settlements** tab;
2. the burg's **Kingdom settlement** line in the Burg editor;
3. `Controllers.SettlementEditor.open(burgId)` on the console.

It renders a **Growth card** (title, green/red condition pills, Grow or Force Grow), then a split area: the left side holds the **Infrastructure card** (add/remove rows, border/wall/bridge flags, a compact borders line) and the **Buildings card** (3×3 blocks of 2×2 lot selects), while the fixed-width right side is the **Info card**. Empty slots are select boxes; occupied slots show a ℹ beside the select that fills the Info card with the structure's requirements and benefits. The Buildings card has a search box that filters the lot selects in place by PF2e name or PF1e burg-building alias. **Building, repair, upgrade, demolition and growth are free in GM mode** — only lot geometry is enforced. All actions go through `Kingdom`; the controller never edits `burg.kingdom`.

The Info card also shows the **Burg organizations** equivalent when one exists, and a **Burg building** select that links the instance to a `burg.downtime.buildings` record or creates one from the matching PF1e template. The link is optional metadata: the two records stay independent, removing the burg building clears the link, and the burg building's card shows the linked kingdom structure.

## Where things live

| Layer | File |
| --- | --- |
| Types | `src/types/kingdom.ts` |
| Rule tables | `src/data/kingmaker.ts` (core), `kingmaker-activities.ts` (41), `kingmaker-events.ts` (45 + d% table), `kingmaker-structures.ts` (76) |
| Building aliases | `src/data/pathfinder-building-aliases.ts` — PF2e ↔ PF1e conceptual pairs for search and display |
| FMG adapter | `src/model/political/kingdom-seed.ts` — derives suggestions from map data |
| Model | `src/model/political/kingdom.ts` — `Kingdom` singleton: CRUD + derived values |
| Settlements | `src/model/political/kingdom-settlements.ts` — Urban Grid geometry and derived settlement values |
| UI | `src/controllers/political/kingdom-sheet.ts` — `Controllers.KingdomSheet.open(stateId)` |
| Settlement UI | `src/controllers/political/settlement-editor.ts` — `Controllers.SettlementEditor.open(burgId)` |
| Entry point | `src/controllers/political/states-editor.ts` — the `kingdom` column (pencil) |
| Console | `FMG.Kingdom` |

## State

`state.kingdom?: KingdomSheet` — created by the dialog ("Found kingdom"), removed with "Remove sheet". Round-trips through `.map` saves automatically (whole-object stringify of `pack.states`). Size is **never stored**: it is derived from the state's provinces.

`burg.kingdom?: KingdomSettlement` holds the settlement's Urban Grid and structures. It is created lazily by `Kingdom.ensureSettlement(burgId)` on first access (village = 1 buildable block, water edge when the province has river/lake/swamp), persists through `.map` saves, and is deleted with the kingdom sheet. Settlement type is stored there so growth survives; otherwise it derives from population. `pendingBuilds` keeps a failed build's paid placement for a free retry next turn. A structure instance may store `downtimeBuildingId`, a loose link to one of the burg's PF1e downtime buildings; the record itself is not shared or merged.

## Settlement operations

All building is **free in GM mode**: costs, checks and activity limits are shown in the UI for reference but are not enforced. The operations only validate the grid geometry (lots, same block, not occupied) and the structure catalog.

- `buildStructure(burgId, structureId, { lots, grid, border })` — places the structure in free lots (any block), sets its infrastructure flag or wall/bridge side, and logs it. No RP/commodity spend, no construction check, no on-build Unrest/Ruin/Fame changes.
- `repairStructure(burgId, instanceId)` — clears `damaged`; no cost or roll.
- `upgradeStructure(burgId, instanceId, structureId)` — checks `upgradeFrom`, expands the footprint inside the block when needed, and replaces the instance in place; no cost or roll.
- `demolishLot(burgId, lot)` / `demolishStructure(burgId, instanceId)` — clears Rubble or removes a structure; no check, no recovery roll, no Unrest.
- `growSettlement(burgId)` — switches to the next type freely (adding the second metropolis grid at metropolis). The usual milestone XP is awarded only when the informational checklist was met.
- `linkStructureToDowntimeBuilding(burgId, instanceId, buildingId | null)` — optional cross-link to a PF1e burg building; validates the target and stores only the id. `clearDowntimeLinks` drops it when the burg building is sold or removed.
- `setBorder(burgId, grid, side, "land" | "water")` — always available; the province's water is a hint, not a lock.
- `addProvinceImprovement` / `removeProvinceImprovement` — free territory edits (Farmland, Work Site, Roads, Fortified, Cleared, River).
- `itemBonusFor(stateId, activityId, skill?, provinceId?)` — the best structure item bonus for the activity: identical structures stack up to the settlement type's Max Item Bonus, different structures take the higher, overlapping settlements take the higher single-settlement bonus. Capital structures apply kingdom-wide; others cover their influence radius (province adjacency via cell neighbours, 0 for islands until bridged). Applied to `attemptActivity` and the Build/Repair/Demolish checks.
- On build: `Famous`/`Infamous` move Fame/Infamy, catalog `ruin` adds Ruin, and `firstBuildUnrest` reduces Unrest once per structure id per turn. Capacity, Consumption, housing and influence are always recomputed from the active structures (damaged ones stop contributing).

## Size

Kingdom Size = the number of provinces the state claims (`state.provinces.length`, min 1) — one province is one kingdom "hex". Size drives the tier (`SIZE_TIERS`): Resource Die type, Control DC modifier and Commodity storage. Control DC = `BASE_CONTROL_DC[level] + tier.dcMod`. Size is never stored on the sheet.

## Seeding (FMG → kingdom)

`Kingdom.suggest(stateId)` reads the map once and proposes a full sheet (see [kingdom-sheet.md §2.2](../plans/kingdom-sheet.md)):

- **Territory**: the state's provinces are the kingdom provinces (no "hex" terminology in the UI); per province the dominant biome/height yields terrain (Rough Terrain RP cost), rivers/lakes, and marker types yield features (bridges → Bridge, ruins/dungeons → Ruins, caves → Refuge, statues/sacred-* → Landmark, civil markers → Structure, raw-good deposits → Resource; danger markers keep a province uncleared). Deposits are kept per province for the commodity column and the income projection.
- **Settlements**: burgs of the state, typed by population (`population × scale × urbanization` vs the Village/Town/City/Metropolis thresholds), each with Consumption.
- **Founding development** (seeded once in `suggestKingdom`, not on every render): a province with a commodity gets a Work Site tagged with that commodity with probability = the state's **stability**; a food-deposit province becomes **Farmland** (1 Consumption offset) with probability `(prosperity + stability) / 2`, otherwise it stays a Farmland candidate.
- **Abilities**: start at 10; the charter, government and heartland selections apply their boosts/flaw (`Kingdom.create` recomputes them when overridden). FMG prosperity/stability/development are shown as *hints* for the free boosts.
- **Ruins/Unrest**: corruption%, shanty share, prosperity and stability seed the four Ruins (points below the threshold 10) and starting Unrest.
- **Government**: suggested from `state.form`; **charter** from diplomacy (Vassal → Grant, Suzerain/Ally → Expansion); **heartland** from the capital's terrain.
- **Relations**: Friendly/Ally/Neutral neighbors, Negotiation DC by neighbor size.
- **Proficiencies**: the government's 2 skills + the 4 invested leaders' picks (≤ 6 trained at level 1).

"Sync from map" re-derives territory and relations; everything else is user-owned.

## Derived values

`Kingdom.size/tier/controlDc/resourceDice/storage/consumption/income/settlementType/skillModifier/settlementsOf/itemBonusFor` — all pure over `pack` + the sheet. `skillModifier = ability mod + proficiency + invested-role status (+1/+2/+3) − Ruin penalty + Unrest tier (already signed)`. `income`: **Potential** counts every province deposit (×2 only for the province's designated Resource commodity, matching the Territory column); **Per turn** counts only Work Sites (1 per site, 2 when harvesting the Resource commodity; an improvement may be tagged `workSite:<commodity>`); the RP row shows the dice as Potential and the expected roll as Per turn. **Consumption** = the settlement Consumption total, with settlement structures applied (Mill/Sewer/Stockyard); **Farmland offsets 1 per settlement in its province (minimum 1)**, so a dense province is not short-changed by the province-granularity model. **Storage** is per commodity: the Size tier's base plus Granary/Lumberyard/Secure Warehouse/Foundry/Stonemason capacity. Upkeep adds **+1 Unrest per Overcrowded settlement** (Residential lots < blocks with structures).

## Sharp edges

- **No Living World / map-simulation integration.** The sheet only reads map data at founding and on "Sync from map"; it never mutates `pack` or drives the economy/stability/faction simulation.
- **User-facing overview:** `docs/wiki/Pathfinder.md` covers both Pathfinder layers (organizations and kingdoms); update it with UI changes. New literal strings belong in `src/locales/en.json` (the CLI extractor rejects the dynamic `t()` keys this feature already uses, so add them manually when needed).
- **Kingdom turns are a guide, not a simulation.** The Turn tab projects the next turn and leaves every change to the GM; **Advance turn counter** only increments the turn and clears per-turn flags. No timers, no map-time coupling, no background execution.
- The pencil handler lives in the delegated `statesBodySection` click listener; keep it **before** the `icon-book` branch.
- `KingdomSheet` is both the controller export and a type name — the type is imported as `KingdomSheetData` in the controller to avoid `noRedeclare`.
- Locked states keep their sheet through regeneration; unlocked states lose it like any other state data.
