# Plan — Pathfinder 2e Kingmaker "Kingdom Sheet" on FMG States

**Created:** 2026-12-01
**Status:** Phases 1–7 complete (2026-12-02)
**GM-tool reframe (2026-12-02):** the sheet is a GM tool first. Settlement building, province improvements, activities and growth are unconstrained (costs/DCs/ranks are informational); the Turn tab is a guide plus projection; events resolve by random roll, forced pass or forced fail.
**Building aliases & cross-links (2026-12-03):** the PF2e structures and PF1e burg downtime buildings stay separate catalogs. `src/data/pathfinder-building-aliases.ts` maps the conceptual pairs for search/display, and a structure instance may optionally store `downtimeBuildingId` to point at one burg building without merging the records.
**Branch:** `pathfinder`
**Rules reference:** `docs/plans/kingmaker-kingdom-rules.md` (+ `kingmaker-kingdom-activities.md`, `kingmaker-settlements-structures.md`, `kingmaker-kingdom-events.md`)
**Pattern to mirror:** `docs/plans/pathfinder-burg-organizations.md` (PF1e burg downtime → `burg.downtime`)

### Implementation status (2026-12-02)

**Done:** catalogs/types; FMG seeding (provinces, features, deposits, settlements, relations; founding Work Sites by stability and Farmland by prosperity+stability); Size = provinces; States-editor pencil; Kingdom Sheet dialog (creation bar, Overview, Territory, Settlements) with editable identity, Unrest/Fame, Ruins, treasury/income and skills/feats; derived values (Control DC, Resource Dice, storage, consumption with per-settlement farmland offset, per-turn income); **Phase 4**: skill/flat checks with degrees and natural 20/1 shifts, RP rolling/spending with the debt rule, the activity effect interpreter, `attemptActivity` with per-step limits and province improvements, the manual turn lifecycle (Upkeep → Commerce → Activity → Event, XP with the 120 cap, milestones, level-up) and the **Turn tab**; **Phase 6**: event outcome effects, `resolveEvent` with the event DC and PC-leader bonus, continuous-event tracking (critical success ends), GM trigger/random roll, and the **Events tab**; **Phase 5 foundation**: `burg.kingdom?: KingdomSettlement` with the 3×3-block/2×2-lot Urban Grid (block-major lots), lazy `Kingdom.ensureSettlement` (population type, water edge from the province), derived settlement level/Overcrowding/Consumption/capacity/influence, and wiring into kingdom consumption, per-commodity storage, income and Upkeep Unrest; **Phase 5 build operations**: `buildStructure`/`repairStructure`/`upgradeStructure`/`demolishLot`/`demolishStructure` with up-front costs, construction checks, degree outcomes (CS refunds, failure credit carried to the next turn, CF rubble), Edifice/rank/water-border/capital/block validation, on-build Unrest/Ruin/Fame and infrastructure/border flags; **Phase 5 growth**: `settlementGrowth` checklist (kingdom level, block fill, Overcrowding) and `growSettlement` with type transitions, the second metropolis grid, and first-growth milestone XP (`firstTown` 60 / `firstCity` 80 / `firstMetropolis` 120) shared with `MILESTONES`; **Phase 5 UI**: the **Settlement Editor** dialog (grid, borders, infrastructure flags, build/repair/upgrade/demolish, growth) opened from the Settlements-tab pencil and the Burg editor; item-bonus influence (province adjacency, capital kingdom-wide, per-type caps); **Phase 7**: Territory row hover highlights the province on the map, the new strings are in `src/locales/en.json`, and `docs/wiki/Pathfinder.md` covers both Pathfinder layers; tests and docs.
**Left:** Nothing on the roadmap; future work is optional polish. **No Living World / map-simulation integration is planned** — the sheet only reads map data at founding and on "Sync from map". Auto-apply covers deterministic outcomes; choices and map-level actions (claims, diplomacy, settlement founding) roll and show printed outcomes for manual application.

---

## 1. Executive Summary & Locked-In Decisions

FMG models sovereign polities (`pack.states`), provinces (`pack.provinces`), settlements (`pack.burgs`), cells (`pack.cells`), resource deposits (`pack.cells.good` → `Good`), map markers, diplomacy, economy and stability. The Kingmaker kingdom rules model a **nation as a character** (four ability scores, 16 skills, 8 leadership roles, XP/levels, Ruin, Unrest, RP, hexes, settlements with structures, monthly turns). This plan adds an **opt-in per-state "Kingdom Sheet"** (`state.kingdom`) that runs those rules *on top of* FMG's existing data, opened from the **States editor** via a **pencil icon immediately left of the notes icon**.

### Locked-In Design Decisions

1. **Opt-in per state, stored on the state.** `State.kingdom?: KingdomSheet` (record 14, auto-serialized). Settlement-level data (Urban Grid, structures) lives on the burg as `Burg.kingdom?: KingdomSettlement` (record 15), mirroring `burg.downtime`, so it survives state merge/annex and can later be edited from the Burg editor. `delete state.kingdom` when the sheet is removed keeps `.map` files clean.
2. **Size counts provinces — no stored hex mode, no area math.** *(Decided 2026-12-01, revised the same day: the area approach was dropped as too coarse.)* `Size = max(1, state.provinces.length)`: each claimed FMG province counts once. The sheet stores no Size; `Kingdom.size()` derives it live. The area-based alternative (state area ÷ 124.71 mi² per 12-mile hex) is recorded below for posterity; provinces are the display and interaction unit for territory.
3. **Derive, don't duplicate.** FMG data is read once to **seed** the sheet (ability scores, terrain features, commodities, settlements, relations) and can be re-read via an explicit **"Sync from map"** action. Ongoing kingdom state (RP, Ruin, Unrest, XP, claimed hexes, structures) is owned by the sheet.
4. **Non-destructive and one-way.** Creating or advancing a sheet never mutates FMG data: the kingdom reads the map at founding and on **"Sync from map"**, and never drives the Living World/economy simulation (no stability/economy adjustments, no faction or autosim hooks). Structures never change burg population.
5. **Rules as data.** Every table (Size tiers, Control DC, charters/governments/heartlands, skills, roles, feats, activities, 42 outcomes, 45 events, 76 structures) is encoded in `src/data/kingmaker.ts` so the turn engine is a generic interpreter and tests can assert against the reference docs.
6. **UI entry point is fixed:** a `kingdom` column in the States editor table placed **immediately before** the existing `note` column, rendered as `<span class="icon-pencil">` (the glyph already has `cursor: pointer` in `div.states`), `inactive` when the state has no sheet. Clicking opens `Controllers.KingdomSheet.open(stateId)`.
7. **No warfare.** *(Decided 2026-12-01.)* Appendix 3 (armies, Kingdom army activities, army Consumption) is out of scope: no army Consumption in the Upkeep phase, no Recruit Army activity, no regiment integration.
8. **Kingdom turns are manual bookkeeping, not simulation.** *(Decided 2026-12-02.)* The "turn engine" is the Kingmaker monthly Kingdom turn, advanced only by an explicit user action in the dialog. It is a pure state machine over `state.kingdom` (phase → phase, roll, spend, log); it never schedules itself, never runs on map time, and never calls or is called by the Living World/economy/stability simulation.

```mermaid
flowchart LR
    SE["States editor row<br/>pencil (left of notes)"] -->|"open(stateId)"| KS["KingdomSheet controller<br/>(tabs: Overview · Territory · Settlements · Turn · Events)"]
    KS -->|"mutates"| KM["Kingdom model<br/>(seed · derived · check · turn · activity · event)"]
    KM -->|"reads once / Sync"| FMG["pack.states · provinces · burgs<br/>cells (biome,h,r,f,good,pop,province) · markers"]
    KM -->|"persists on"| ST["state.kingdom"] & BU["burg.kingdom"]
    KM --- CAT["src/data/kingmaker.ts catalogs"]
```

---

## 2. FMG Data vs. Kingmaker Rules

### 2.1 The shape mismatch: hexes vs. cells — RESOLVED

**Decision (2026-12-01): Size = number of claimed provinces** (`state.provinces.length`, min 1). An earlier area-based rule (state area ÷ 124.71 mi² per 12-mile hex) was replaced the same day as too coarse for typical maps. Provinces are also the display and interaction unit for the Territory tab; raw cell counts are never used. The alternatives considered are recorded below.

| Mode | Unit | Pros | Cons | When |
| --- | --- | --- | --- | --- |
| **`province`** (default) | `pack.provinces[i]` (`state.provinces`) | Already persisted, named, colored, editable in the Provinces editor; right granularity (FMG states have ~3–25 provinces ≈ Territory→State tiers); each has a capital burg; `cells.province` gives instant cell aggregation | Not literally hex-shaped; count driven by FMG's growth model, not terrain | Any map |
| `cell` | each `pack.cells.i` | True hexagons when `options.map.graph.sampling` is `hexPointy`/`hexFlat` with `jitter 0`; exact 1-hex-per-claim feel | Only for hex-lattice maps; otherwise thousands of "hexes" | `organicHexes`, `pointyHexBoard`, `flatHexBoard` presets |
| `area` | virtual hex overlay of width `hexWidth` (default 12 map-miles) | Consistent Size across maps; hexes computed from `grid.spacing` and `options.map.units.distance.scale` | Needs overlay geometry (axial coords from cell centroids) and a legend toggle; not persisted by FMG | Scale-accurate campaigns |

**Size tier calibration** (Kingmaker 1–9 / 10–24 / 25–49 / 50–99 / 100+) maps as: province mode → raw province count; cell mode → `floor(cells / cellsPerHex)` is 1 (each cell is a hex) so use `state.cells` directly *only* on hex boards; area mode → `floor(area / hexArea)`. A `sizeScale` multiplier (default 1) lets GMs compress large maps.

### 2.2 Mapping table

| Kingmaker concept | FMG source | Derivation (seed) |
| --- | --- | --- |
| **Hex terrain** (Rough Terrain RP: Mtn 12 · Swamp 8 · Forest 4 · Hills 2 · Plains 1) | `cells.biome`, `cells.h` within the unit | Dominant land biome/height: Glacier/Taiga-high → Mountains (or `h ≥ mountains`); Wetland → Swamp; forests (biomes 5–9) → Forest; `h ≥ hills` → Hills; else Plains |
| **River / lake hex** (Fishing, Irrigation, Bridge, Water Borders) | `cells.r[i] > 0`, `cells.f[i]` → `Feature.type === "lake"` | Unit has a river/lake if any cell does |
| **Landmark** | `pack.markers` types `statues`, `sacred-mountains`, `sacred-forests`, `sacred-pineries`, `sacred-palm-groves`, `volcanoes`, `waterfalls`, `hot-springs`, `mirage` | Marker's `cell` → unit; one feature per hex (first wins) |
| **Refuge** | markers `caves` | as above |
| **Ruins** | markers `ruins`, `dungeons`, `necropolises`, `disturbed-burials`; FMG ruin generation | as above |
| **Structure** | markers `lighthouses`, `guild-halls`, `libraries`, `merchant-houses`, `temples`; `burg.citadel` for the capital hex | as above |
| **Bridge** | markers `bridges`; burgs on river cells (`cells.r[burg.cell] > 0`) | as above |
| **Resource** (Lumber/Ore/Stone) | `pack.cells.good` ∈ raw goods with tags `construction`/`ore`/`metal`/`mineral` (Wood, Stone, Marble, Iron, Copper, Tin, Saltpeter, Coal…) | Unit has ≥N deposit cells of one good |
| **Farmland** | food goods (`Grain`, `Cattle`, `Dates`, `Olives`, `Wine`, `Honey`) deposits; biome Grassland/Savanna | At founding, a food-deposit province becomes **Farmland** with probability `(prosperity + stability) / 2` (else it stays a Farmland candidate). Each Farmland offsets 1 Consumption **per settlement in its province** (minimum 1) |
| **Hazard/encounter to Clear** | markers `brigands`, `pirates`, `hill-monsters`, `lake-monsters`, `sea-monsters`, `rifts`, `dungeons`, `encounters` | Hex is *uncleared* until those markers are removed/locked-resolved |
| **Commodities** (Food · Lumber · Luxuries · Ore · Stone) | `Good.tags` per `options.map.goods` | `food` → Food; `Wood` → Lumber; `ore`/`metal` raw → Ore; `construction` raw (Stone, Marble, Clay, White sand) → Stone; `luxury` → Luxuries. Deposits per unit from `cells.good` |
| **Work Site** (lumber camp / mine / quarry) | same deposits | At founding, a province with a commodity gets a Work Site (`workSite:<commodity>`) with probability = the state's **stability**; `Establish Work Site` creates one later |
| **Settlements** | `pack.burgs.filter(b => b.state === state.i && !b.removed)` | One settlement per burg; `burg.kingdom` holds the grid |
| **Settlement type** (Village ≤400 · Town ≤2k · City ≤25k · Metropolis) | `burg.population × options.map.units.population.scale` | Thresholds on real population |
| **Consumption** | derived | Village 1 · Town 2 · City 4 · Metropolis 6, modified by structures |
| **Blocks filled / lots** | derived from type | Village 1 block; Town 2–4 (by population); City 9; Metropolis 10+ |
| **Capital** | `state.capital` | Palace/Castle/Town Hall rule; influence kingdom-wide |
| **Freehold** | neutral burgs (`burg.state === 0`) in/near adjacent units | `Pledge of Fealty` targets |
| **Charter** (suggestion) | `state.diplomacy` toward neighbors | `Vassal` → Grant; `Suzerain`/strong ally → Expansion; else Open; player picks |
| **Government** (suggestion) | `state.form` | Monarchy → Feudalism · Republic → Republic · Theocracy → Thaumocracy · Union → Oligarchy · Anarchy → Despotism |
| **Heartland** | capital unit's terrain | Forest/Swamp → Culture · Hill/Plain → Loyalty · Lake/River → Economy · Mountain/Ruins → Stability |
| **Ability scores** (start 10) | `Accounts.ofState(id).prosperity`, `Stability.get(id)`, `Development.getAverages(cells.state)`, urban/rural split | Culture ← urban share; Economy ← prosperity; Loyalty ← stability; Stability ← development (each shown as a hint); the charter/government/heartland apply the rules' boosts and flaw |
| **Ruin (initial points, 0–9)** | `Corruption.ofState(s, collected)`, shanty share (`Σ burg.shanty / Σ population`), `1 − prosperity`, `1 − stability` | Corruption · Crime · Decay · Strife respectively (scaled ×9) |
| **Unrest (initial)** | none | Starts at 0 (the rules' founding value); Ruin seeds stay one-time heuristics |
| **Level / XP** | none | Manual; suggested from the largest settlement type (Village 1–2, Town 3–8, City 9–14, Metropolis 15+) |
| **Leaders** | none | Free text in the Personnel card; role assignment UI; PCs flagged `isPc` |
| **Trade agreements** | none | Start empty; the Establish Trade Agreement activity adds them (phase 4) |
| **Commodity storage** | Size tier + structures (Granary/Lumberyard/Secure Warehouse/Foundry/Stonemason) | Derived |

### 2.3 What FMG does not provide (the sheet must own it)

XP/level, Resource Dice & RP, Unrest, Ruin points/thresholds/penalties, Fame/Infamy, skill proficiencies and feats, leadership roles & invested roles & vacancy tracking, claimed/cleared status per hex, terrain improvements (Farmland, Work Site, Fortify, Roads, Bridge), turn counter/phase and per-turn modifiers (bonus/penalty dice, circumstance bonuses with expiry), active Continuous events, settlement Urban Grid + structures + Rubble + Overcrowded, history log.

### 2.4 What FMG has that Kingmaker ignores (no integration)

`state.economy` (taxes, budget, treasury) and the Living World simulation are **not** integrated — the kingdom uses its own RP, Ruin and Unrest and never writes back to the map or the sim. `burg.production`, `cells.prosperity/development`, `state.expansionism/type` and marker economy/stability impacts are used only as one-time founding seeds (see §2.2) or ignored.

---

## 3. Data Model (`src/types/kingdom.ts`)

```ts
export type KingdomAbility = "culture" | "economy" | "loyalty" | "stability";
export type KingdomSkill = "agriculture" | "arts" | "boating" | "defense" | "engineering" | "exploration" | "folklore"
  | "industry" | "intrigue" | "magic" | "politics" | "scholarship" | "statecraft" | "trade" | "warfare" | "wilderness";
export type ProficiencyRank = "trained" | "expert" | "master" | "legendary";
export type RuinKind = "corruption" | "crime" | "decay" | "strife";
export type Commodity = "food" | "lumber" | "luxuries" | "ore" | "stone";
export type LeadershipRole = "ruler" | "counselor" | "general" | "emissary" | "magister" | "treasurer" | "viceroy" | "warden";
export type HexTerrain = "mountains" | "swamps" | "forests" | "hills" | "plains";
export type TerrainFeature = "bridge" | "farmland" | "freehold" | "landmark" | "refuge" | "resource" | "ruins" | "settlement" | "structure" | "workSite";
export interface KingdomRuin { points: number; threshold: number; penalty: number }

export interface KingdomProvince {
  id: string;              // "province:<id>"
  name?: string;           // province name
  claimed: boolean;        // in the kingdom
  cleared: boolean;        // hazards/encounters removed
  terrain: HexTerrain;
  hasRiver: boolean; hasLake: boolean;
  feature?: TerrainFeature;
  featureLabel?: string;   // display label from the source marker/deposit
  resourceCommodity?: "lumber" | "ore" | "stone";
  deposits?: { commodity: Commodity; goods: string[]; cells: number }[]; // raw goods found here
  improvements: string[];  // "farmlandCandidate", "farmland", "workSite"…
  note?: string;
}

export interface KingdomLeader { name: string; isPc: boolean; invested: boolean; missedDowntime?: boolean }

export interface TurnModifier {                 // expires at the stated time
  source: string; type: "circumstance" | "status" | "item"; value: number;
  scope: string;                                // ability, skill, activity or "all"
  until: "endOfTurn" | "endOfNextTurn" | "nextTurnStart";
}

export interface ActiveEvent { id: string; sinceTurn: number; data?: Record<string, number | boolean | string> }

export interface KingdomSheet {
  version: 1;
  name: string;
  // Size is never stored: Kingdom.size() derives it from the state's provinces
  level: number; xp: number;
  charter?: CharterId; government?: GovernmentId; heartland?: HeartlandId;
  abilities: Record<KingdomAbility, number>;
  proficiencies: Partial<Record<KingdomSkill, ProficiencyRank>>;
  feats: string[];
  leaders: Partial<Record<LeadershipRole, KingdomLeader>>;
  fameInfamy: "fame" | "infamy"; famePoints: number;
  rp: number; bonusDice: number; penaltyDice: number;
  commodities: Record<Commodity, number>;
  unrest: number;
  ruins: Record<RuinKind, KingdomRuin>;
  provinces: Record<string, KingdomProvince>; // keyed by province id
  relations: { name: string; dc: number }[];
  tradeAgreements: string[];
  turn: number; phase: "upkeep" | "commerce" | "activity" | "event";
  turnFlags: Record<string, number | boolean>;  // activity counts used, "claimedThisTurn", DC adjustments (Clandestine DC, Quell skill used…)
  modifiers: TurnModifier[];
  activeEvents: ActiveEvent[];
  milestones: string[];                     // claimed milestone ids
  log: { turn: number; text: string }[];
}

// On Burg
export interface KingdomSettlement {
  type: "village" | "town" | "city" | "metropolis";
  grids: SettlementGrid[];                  // metropolis may have several
  structures: KingdomStructureInstance[];   // instance metadata; grid lots are authoritative
  pendingBuilds?: PendingBuild[];           // paid failures, retryable next turn
}

export interface SettlementGrid {
  borders: { n: "land" | "water"; e: "land" | "water"; s: "land" | "water"; w: "land" | "water" };
  walls: { n?: boolean; e?: boolean; s?: boolean; w?: boolean };
  bridges: { n?: boolean; e?: boolean; s?: boolean; w?: boolean };
  infrastructure: { pavedStreets?: boolean; sewerSystem?: boolean; magicalStreetlamps?: boolean };
  lots: (string | null)[];                  // 36 slots; structure instance id or null (empty) — rubble is a structure with id "rubble"
}

export interface KingdomStructureInstance {
  id: string; structureId: string;          // catalog key
  grid: number; lots: number[];             // occupied lot indexes
  damaged?: boolean; rubble?: boolean;
  border?: "n" | "e" | "s" | "w";           // wall / bridge side
  builtTurn: number;
  focus?: string;                            // guildhall/trade shop trade
}

export interface PendingBuild {
  action: "build" | "repair" | "upgrade";
  structureId: string; instanceId?: string;
  grid: number; lots: number[];
  skill?: KingdomSkill; border?: "n" | "e" | "s" | "w";
}
```

Additions to entity interfaces:

```ts
// src/model/political/states-generator.ts (State)
/** Pathfinder 2e Kingmaker kingdom sheet; see docs/plans/kingdom-sheet.md */
kingdom?: KingdomSheet;
// src/model/political/burgs-generator.ts (Burg)
/** Pathfinder 2e Kingmaker settlement (Urban Grid + structures) */
kingdom?: KingdomSettlement;
```

---

## 4. Catalogs (`src/data/kingmaker.ts`)

Pure data, no logic. Every entry carries its AoN/page reference for traceability.

| Export | Content |
| --- | --- |
| `KINGDOM_ABILITIES`, `KINGDOM_SKILLS` | key ability per skill; trained-only activity list |
| `CHARTERS`, `GOVERNMENTS`, `HEARTLANDS` | boosts/flaws, trained skills, bonus feat (rules §2) |
| `SIZE_TIERS` | Size range → nation type, die, DC mod, storage |
| `BASE_CONTROL_DC` | levels 1–20 |
| `ADVANCEMENT` | per-level features (for UI hints and auto-grant prompts) |
| `LEADERSHIP_ROLES` | key ability, vacancy penalty, New Leadership affinity |
| `KINGDOM_FEATS` | 17 feats with prerequisites (machine-readable) |
| `ACTIVITIES` | 41 activities (army activities are Appendix 3, out of scope): id, name, step, traits, skills (with alternatives and conditions), cost expression (`{ rp?: number \| "terrain" \| "rd"; commodity?: ... }`), DC rule (`"control"` \| number \| `"negotiation"` \| `"control+2"`…), requirements text, outcomes (CS/S/F/CF) as **effect objects** (see §5.3), special notes |
| `STRUCTURES` | 76 structures: level, traits, lots, cost, construction (skill, rank, DC), upgrades, item bonus targets, ruin, effects (flags for automation: `reducesUnrestOnBuild`, `capacity: { commodity, +1 }`, `consumption: -1`, `requiresWaterBorder`, `blockRequires: ["mansion","nobleVilla"]`, `cannotShareBlockWith: "residential"`, `settlementLevel: +1 (max 3)`) |
| `EVENTS` | 45 events: modifier, traits, location rule, skill, leader, outcomes, resolution, special flags; `RANDOM_EVENT_TABLE` (d% ranges) |
| `MILESTONES` | id, XP, condition key |
| `TERRAIN_RP_COST`, `NEGOTIATION_DCS` | sidebars |
| `FMG_TERRAIN_FROM_BIOME` | biome/height → Kingmaker terrain |

---

## 5. Model (`src/model/political/kingdom.ts`)

`export const Kingdom = new KingdomModule()` — pure, no DOM. Globals read: `pack`, `options`.

### 5.1 Lifecycle & seeding
- `create(stateId, init?: Partial<KingdomSheet>) → KingdomSheet`: builds the sheet from `suggest(stateId)` then applies overrides; sets `state.kingdom`.
- `suggest(stateId) → Partial<KingdomSheet>`: implements §2.2 (abilities, ruins, unrest, provinces, settlements, relations, trade agreements, charter/government/heartland hints, level hint). Pure over `pack`.
- `sync(stateId)`: re-reads FMG data for the parts marked derivable (features from markers/deposits, settlements list, relations) without touching RP/Ruin/XP.
- `remove(stateId)`: deletes `state.kingdom` and orphan `burg.kingdom` references; `Pack.markChanged()`.

### 5.2 Derived values (memoized per state, invalidated on mutation)
`sizeTier(stateId)`, `controlDc(stateId)`, `resourceDice(stateId)` (count + die), `storage(stateId)` (base + structures), `consumption(stateId)` (settlement totals; the Farmland offset is 1 per settlement in a farmland province, minimum 1), `income(stateId)` (per-turn yields + RP average), `abilityMod`, `proficiencyBonus(skill)`, `skillModifier(skill)` (ability + proficiency + status from invested roles − ruin − unrest), `unrestPenalty`, `settlementInfluence(burgId)`, `isOvercrowded(burgId)`, `maxItemBonus(burgId)`, `itemBonusFor(activity, provinceId?)` (influence rules; capital kingdom-wide; stacking of identical structures up to cap; highest-only across overlapping settlements).

### 5.3 Check resolution & effects
- `roll(sides)` via the app's seeded RNG (`rand` from `src/utils/probability-utils.ts`); `flatCheck(dc)`; `skillCheck(stateId, skill, dc, { bonus, item }) → { roll, total, degree, csFame }` with nat 20/1 degree shifts; auto-grants Fame on CS; consumes a pending *Creative/Supernatural Solution* if the sheet holds one.
- `spendRp(stateId, amount)`: enforces the debt rule (drain to 0 + Ruin +1 of choice).
- `applyEffects(stateId, effects: KingdomEffect[])`: a small interpreter for `{ rp?, rpDice?, commodity?, unrest?, ruin?, ruinPenalty?, fame?, rd?: {bonus,penalty}, consumption?, consumptionTurns?, structureRubble?, freeStructure?, claimHex?, featureDestroyed?, followUpEvent?, modifier?, milestone?, xp? }` — this is what activity/event outcomes compile to.

### 5.4 Turn guide and projection (`turnProjection(stateId)`) — GM tool
The Turn tab no longer enforces phases. `turnProjection` returns what a turn would change: Resource Dice and expected/projected RP, per-commodity current/income/storage/projected stock, Consumption and Food left, Unrest including Overcrowded settlements and the ≥10 warning, suggested activity counts, event DC/chance and the XP projection (event, surplus RP, next Size milestone). The GM may **Apply XP projection** and **Advance turn counter**; advancing only increments `sheet.turn` and resets per-turn flags. The phase list is a guide, and the collapsible Activities (GM) section can roll any activity without per-step limits (outcomes still apply).

### 5.5 Activities, events, settlements
- `attemptActivity(stateId, activityId, { skill?, provinceId?, commodity? }) → ActivityResult`: rolls the activity and applies its outcome effects with **no per-step limit and no RP cost**; counts are still recorded for the guide.
- `resolveEvent(stateId, eventId, mode)`: `mode` is `random` (roll the event skill at Control DC + modifier), `pass` (success outcome without a roll) or `fail` (failure outcome without a roll). Outcome effects still apply; continuous events persist until a critical success or GM end.
- Settlement ops (`kingdom-settlements.ts` + `Kingdom`): `ensureSettlement`, `buildStructure`, `repairStructure`, `upgradeStructure`, `demolishLot`, `demolishStructure`, `growSettlement`, `setBorder`, `addProvinceImprovement`, `removeProvinceImprovement`. **Building is free**: costs/DC/ranks are informational; only lot geometry is validated. Growth is free, with milestone XP only when the informational checklist is met. Derived values (filled blocks, settlement level, Overcrowding, consumption, capacity, influence) are recomputed from the structures, never stored counters.

---

## 6. UI & User Experience

### 6.1 States editor entry — pencil icon left of the notes icon

File: `src/controllers/political/states-editor.ts`. Three insertion points plus one handler branch (all verified against the current file):

**(a) Column definition** — insert before `{ key: "note", width: "1.1em" }` (currently L278):
```ts
  { key: "kingdom", width: "1.1em", tip: t("Kingdom sheet (Pathfinder 2e Kingmaker)") },
  { key: "note", width: "1.1em" },
```
Label-less columns render an empty header cell (`renderEditorHeader` in `src/ui/dialog/table.ts`), so the header stays aligned. Saved dialog layouts key columns by name; a new key falls back to defaults, so existing user layouts are unaffected.

**(b) State row** — insert before `${noteIcon(t("Edit free text notes (legend)"))}` (currently L726):
```ts
      <span data-col="kingdom" data-tip="${s.kingdom ? t("Edit kingdom sheet: {{name}}", { name: s.kingdom.name }) : t("Create kingdom sheet (Pathfinder 2e Kingmaker)")}" class="icon-pencil pointer${s.kingdom ? "" : " inactive"}"></span>
      ${noteIcon(t("Edit free text notes (legend)"))}
```
`div.states .icon-pencil` already has `cursor: pointer` (`src/index.css:1542`); the `inactive` class reuses the row's existing dimming (as the focus pin does) to show "no sheet yet".

**(c) Neutrals row** — insert before `<div data-col="note"></div>` (currently L639):
```ts
        <div data-col="kingdom"></div>
        <div data-col="note"></div>
```

**(d) Click handler** — in the `statesBodySection` click listener (currently L436–458), before the `icon-book` branch:
```ts
    else if (classList.contains("icon-pencil")) void Controllers.KingdomSheet.open(stateId);
```
Register lazily in `src/controllers/index.ts` next to `StatesEditor`:
```ts
  KingdomSheet: () => import("./political/kingdom-sheet").then(m => m.KingdomSheet),
```
Mobile: add `mobileHidden: true` to the column if the row gets too wide on phones (column is reachable through the column menu).

### 6.2 Kingdom Sheet dialog (`src/controllers/political/kingdom-sheet.ts`) — implemented (phase 3)

`DIALOG_ID = "kingdomSheetDialog"`; built on open, destroyed on close (dialog memory rule). Follows the burg-organizations-editor pattern: `dialogTabs`/`tabBtn` buttons, a scrolling `.ksPanels` container, `.ksTable` tables and `.ksCard` cards.

**Header** (justified): kingdom name in **black bold**, full name, and badges (Level, XP, Size + nation tier, Control DC, Unrest — warn-styled at ≥ 10).

**Creation** (no sheet yet): a single bar — kingdom name (prefilled) on the left, **Found Kingdom** on the right. Charter, government, heartland and reputation seed from the map and remain editable in the Overview selects.

**Tabs:**
- **Overview** — the whole sheet in one place:
  1. Justified inline-flex identity row (100% width): select boxes for **Charter**, **Government**, **Heartland** and **Reputation** (Fame/Infamy); changing charter/heartland recomputes ability scores, changing government also swaps its bonus feat (proficiencies are user-managed and survive).
  2. A row just below with the editable **Unrest** (status penalty shown) and **Fame/Infamy** points.
  3. Two-card row: **Ability scores & Ruins** (each ability aligned with its opposed Ruin: score, mod, points vs threshold, penalty — all ruin fields editable) and **Personnel** (role, key ability, invested ✓, leader).
  4. **Income per turn** table: Resource | Per turn | Potential | **Stock** (editable RP / Commodity inputs; storage is a guide, not a cap) | Storage; the RP row shows the dice as Potential and the expected average as Per turn, with Consumption after Farmland below.
  5. **Kingdom skills** table (states-editor table formation: fixed column tracks, compact rows): Skill | Ability | Rank (untrained/trained select, enforcing the trained cap: 6 at level 1, +1 per skill-increase gate) | Mod.
  6. **Kingdom feats** table: Feat | Info | ✕ remove; an Add select lists feats the kingdom qualifies for (level gate, parsed prerequisites, duplicates only for repeatable feats).
- **Territory** — province table (name, terrain + RP cost, water, feature, cleared, commodity deposits with their yield, improvements) with the Size note. Hovering a row outlines that province on the map. Improvement chips can be added or removed freely (Farmland, Work Site, Roads, Fortified, Cleared, River).
- **Turn** — a guide and projection of the next turn (RP, commodities, Consumption, Unrest, activities, event, XP) with optional Apply XP and Advance turn counter. A collapsible Activities (GM) section rolls activities without limits.
- **Events** — trigger/roll an event, resolve it with Random roll / Pass / Fail, track continuous events; the reference is a collapsed accordion.
- **Settlements** — burg table (name ★ capital, type, population, Consumption, growth gate) plus a pencil column that opens the **Settlement Editor** for that burg.
**Footer:** "Sync from map" and "Remove sheet".

Design tokens follow existing editors (`.dialog`, `.editorToolbar`, `data-tip` tooltips). All actions go through `Controllers.KingdomSheet` → `Kingdom` model; the controller never mutates `pack` directly.

### 6.3 Settlement Editor (`src/controllers/political/settlement-editor.ts`) — Phase 5 ✅

A dedicated, feature-rich dialog opened from three places: the **pencil column** in the Kingdom Sheet's Settlements tab, the **Burg editor** ("Kingdom settlement" summary line, mirroring the Organizations line), and `Controllers.SettlementEditor.open(burgId)`.

1. **Growth card** — full width: title, inline green/red pills for kingdom level, block fill and Overcrowding, and **Grow** when all are met (otherwise **Force Grow**).
2. **Split area** — the left side grows with the dialog and holds the Infrastructure and Buildings cards; the right side is a fixed-width **Info card**.
3. **Infrastructure card** — one row per grid-wide structure or border wall/bridge, with add/remove rows; Structure and Flags are inline selects like the Kingdom Skills rank select. When empty it shows a **None** row.
4. **Buildings card** — a compact 3×3-block grid of 2×2 lots. Each lot is a hidden building select (Empty until selected); an occupied lot shows a ℹ beside the select.
5. **Info card** — shows “Info — Click on a piece of Infrastructure or Building to see its information.” until an ℹ is clicked, then the structure's level, traits, lots, cost, construction requirements, item bonus, effects and upgrades.

Construction is free in GM mode: no cost, activity or roll, and only lot geometry is enforced. The growth checklist is informational; Grow always works and milestone XP applies only when it was met.

All actions go through `Kingdom`; the controller never edits `burg.kingdom`.

### 6.4 Item-bonus influence — Phase 5 ✅

`Kingdom.itemBonusFor(stateId, activityId, skill?, provinceId?)` derives the best item bonus from the settlements' active structures: identical structures stack up to the type's Max Item Bonus, different structures take the higher bonus, and overlapping settlements take the higher single-settlement bonus. Capital structures apply kingdom-wide; other settlements cover their influence radius (province adjacency comes from cell neighbours, islands have 0 until bridged). The bonus feeds `attemptActivity` and the activity checks the GM still chooses to roll.

---

## 7. Persistence, Options, Console

- **`.map`**: `state.kingdom` and `burg.kingdom` round-trip automatically (records 14/15, whole-object `JSON.stringify`). No new records. Bump `sheet.version` if the shape changes; add an `isOlderThan` block in `auto-update.ts` only if a format change is needed.
- **Regeneration**: locked states already preserve their objects; unlocked states regenerated by `States.regenerate()` lose the sheet unless `state.lock` — document this in the UI (lock icon next to pencil is already in the row).
- **Options**: no map-level options needed; per-sheet defaults live on the sheet.
- **Console**: expose `Kingdom` on the `FMG` object (`src/app/fmg.ts`) as `BurgDowntime` is.
- **i18n**: all strings through `t()`; new keys added to locale files per project convention.

---

## 8. Architecture & File Layout

| Layer | File | Notes |
| --- | --- | --- |
| Types | `src/types/kingdom.ts` | §3 |
| Catalogs | `src/data/kingmaker.ts` (+ `kingmaker-activities.ts`, `kingmaker-events.ts`, `kingmaker-structures.ts` if size warrants) | §4; reference-verified tables |
| Model | `src/model/political/kingdom.ts` (turn/events) + `kingdom-settlements.ts` (grid, derived values, growth) | §5; pure, testable |
| FMG adapter | `src/model/political/kingdom-seed.ts` | §2.2 derivations (biome/height, goods, markers, economy/stability reads) |
| Controller | `src/controllers/political/kingdom-sheet.ts` | §6.2 |
| Settlement UI | `src/controllers/political/settlement-editor.ts` | §6.3 |
| Editor hook | `src/controllers/political/states-editor.ts`, `src/controllers/political/burgs/burg-editor.ts` | §6.1 + settlement summary line |
| Registry | `src/controllers/index.ts`, `src/app/fmg.ts` | lazy import + console exposure |
| Docs | `docs/architecture/kingdom-sheet.md`, `docs/architecture/data-model.md` (States/Burg sections) | |
| Tests | co-located `*.test.ts` per file | §9 |

---

## 9. Testing

- **Catalogs**: every activity/event/structure count matches the reference docs (41 / 45 / 76); every outcome string compiles to ≥1 effect; upgrade graphs are acyclic; costs parse.
- **Seeding**: snapshot-based tests with a fixture map: biome→terrain, deposits→Resource/Farmland, markers→features, population→settlement type, diplomacy→relations, `state.form`→government hint.
- **Derived math**: Control DC across tiers (e.g., level 4 + Size 30 ⇒ 18 + 2 = 20); skill modifier stacking (same type = highest/worst only; structure item bonuses stack to cap; capital = kingdom-wide); Ruin overflow; Unrest tiers; consumption.
- **Turn engine**: a scripted 3-turn run asserting RP roll bounds, Consumption payment alternatives, event DC bookkeeping (16 → 11 → …), XP cap 120, level-up gating.
- **Activities/events**: representative outcomes (Claim Hex CS grants extra Region activity; Quell Unrest skill rotation; Repair Reputation DC +2; Plague modifiers with/without Dump/Sewer; continuous resolution).
- **Settlements**: Overcrowding rule (Residential ≥ blocks), Water-border-only structures, Edifice uniqueness, rubble placement/demolition, village→town transition gating.
- **Persistence**: `state.kingdom`/`burg.kingdom` survive `JSON` round-trip and `States.regenerate()` for locked states (pattern: `burg-downtime-persistence.test.ts`).
- **Controller (jsdom)**: pencil column renders for states and placeholder for neutrals; click opens `KingdomSheet.open(id)`; tab switching; structure picker filtering.
- **E2E (manual, not auto-run)**: open States editor → pencil → create sheet → run one turn → reload → sheet intact.

---

## 10. Phased Implementation Roadmap

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| **1. Catalogs & types** ✅ | `src/types/kingdom.ts`, `src/data/kingmaker*.ts` with all tables; catalog tests (`src/data/kingmaker.test.ts`: counts 41/45/76/17/16/8, upgrade-graph acyclicity, stat bounds) | tests green |
| **2. Seed & derived** ✅ *(pulled forward into phase 3)* | `kingdom-seed.ts`, `Kingdom.suggest/create/sync/remove`, derived values (`src/model/political/kingdom.test.ts`) | fixture-map seeding; math tests |
| **3. Entry point & read-only sheet** ✅ | States editor pencil (§6.1), dialog with Overview/Status/Territory/Settlements **views**, creation flow, sync/remove (`src/controllers/political/kingdom-sheet(.test).ts`) | jsdom tests; suite green |
| **4. Checks, activities & turn engine** ✅ | `check`/`flatCheck` (degrees, natural 20/1, Fame on CS), `spendRp` debt rule, effect interpreter, `attemptActivity` (per-step counts, region improvements, terrain cost), `rollResourceCollection`, `adjustUnrest`, `payConsumption`, `collectTaxes`, `tradeCommodities`, `rollEventPhase` (DC bookkeeping), `applyTurnXp` (event XP, 120 cap, size milestones, level-up), `advancePhase`/`endTurn`, **Turn tab** | tests green |
| **5. Settlement building** ✅ | Types, `burg.kingdom`, grid geometry, derived math/wiring, build/repair/demolish/upgrade/rubble, growth + XP, item-bonus influence, **Settlement Editor** (Settlements-tab pencil + Burg editor) | settlement tests |
| **6. Events** ✅ *(pulled ahead of phase 5)* | event outcome effects (16+ events), `resolveEvent` (event DC = Control DC + modifier, PC-leader bonus), continuous tracking (`activeEvents`, critical success ends), `triggerEvent` (GM/random), **Events tab** (current event, active list, trigger, reference table) | tests green |
| **7. Polish** ✅ | Territory row hover highlights the province; strings extracted into `src/locales/en.json`; persistence notes in the docs and the new `docs/wiki/Pathfinder.md` page (kingdoms + organizations) | tests green |

---

## 11. Open Questions

1. ~~Default `hexMode`~~ — **resolved**: Size counts the state's provinces (decision 2).
2. ~~Size on large maps~~ — **resolved**: province counting replaced the area heuristic; large maps simply start at a higher tier.
3. ~~Reflecting claims on the map~~ — **removed**: no map mutation and no Living World integration (decision 4).
4. ~~Warfare (Appendix 3)~~ — **resolved**: out of scope (decision 7).
5. ~~Where structures live~~ — **resolved**: `burg.kingdom` (decision 1).
6. **Party level for the kingdom's max level**: no party concept in FMG — expose as a sheet field ("Party level", default 20 = uncapped)?
