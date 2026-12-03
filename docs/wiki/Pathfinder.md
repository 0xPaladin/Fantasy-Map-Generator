# Pathfinder kingdoms and organizations

This fork adds two independent **Pathfinder** layers on top of a generated map:

- **Kingdoms** — a Pathfinder 2e *Kingmaker* kingdom sheet for a state, with a turn guide/projection, territory, events and free-form settlement building.
- **Organizations** — Pathfinder 1e *downtime* organizations, teams, buildings and rooms inside a burg.

Both are built as **GM tools**: the GM places organizations, structures, improvements and events as the story needs. Rule costs, DCs and skill requirements stay visible for reference, but they do not block the GM. Both layers are optional and local to their entity. They never change the generated map or run the Living World simulation. The full rules live in the repository under `docs/plans/`; this page is the in-app overview.

> **Rule-system pill:** every Pathfinder dialog has a `Pathfinder ▾` pill in its top-right corner. Switching to `FATE` shows the parallel FATE sheet instead. Pathfinder and FATE data are stored separately and switching never deletes anything.

---

## Kingdoms (Pathfinder 2e Kingmaker)

### Opening the sheet

Open the **States editor** and click the pencil in the **kingdom** column, immediately left of the notes icon. A dimmed pencil means the state has no kingdom yet; clicking it opens the creation bar.

1. Check the suggested name (taken from the state).
2. Click **Found Kingdom**.

Charter, government, heartland, reputation, ability scores, trained skills, feats, Ruins and starting Unrest are seeded from the map. Everything remains editable in the **Overview** tab.

### What the sheet tracks

- **Size** is the number of the state's provinces (one province = one kingdom "hex"); it is never stored, so claiming provinces on the map changes Size and its tier.
- **Level / XP**, Control DC, Resource Dice, RP, the five commodity stocks (Food, Lumber, Luxuries, Ore, Stone) and their storage guidance.
- **Unrest**, the four **Ruins** (Corruption, Crime, Decay, Strife), **Fame/Infamy**, and the four ability scores with their 16 skills.
- **Eight leadership roles**, the kingdom's feats, relations and trade agreements.
- **Provinces**: terrain, water, derived features, deposits, cleared state and improvements.
- **Settlements**: each burg's Urban Grid, structures and growth.

### Tabs

| Tab | What it does |
| :--- | :--- |
| **Overview** | Identity selects, Unrest/Fame, ability scores aligned with their Ruins, personnel, per-turn income and stock, skills and feats. |
| **Territory** | Province table. Hover a row to outline that province on the map. Add or remove improvements (Farmland, Work Site, Roads, Fortified, Cleared, River) freely from each row. |
| **Settlements** | Burg table with type, population, Consumption, growth gate and a pencil to open the **Settlement Editor**. |
| **Turn** | A **projection** of what a turn would change, a phase guide, free GM activities and the turn log. |
| **Events** | Trigger an event, resolve it by roll, forced pass or forced fail, track continuous events, and expand the reference accordion when needed. |

### Turn guide and projection

The Turn tab does not run a state machine and does not change numbers on its own. It shows what would happen **if a turn were taken now**:

- Resource Dice and expected RP; current → projected RP.
- Each commodity's current stock, per-turn income and storage cap.
- Consumption, Food left, Unrest (including Overcrowded settlements) and any Ruin consequence.
- Suggested Leadership/Region/Civic activity counts.
- The event check DC and chance, and the XP projection (event XP, surplus RP, next Size milestone).

Use **Apply XP projection** if the table is ready for that bookkeeping, and **Advance turn counter** when the story moves on. Advancing only increments the turn and clears per-turn flags; it does not roll, spend or apply anything. The same tab has a collapsible **Activities (GM)** section: every activity can be rolled any number of times, and its printed outcome effects still apply. The phase guide (Upkeep → Commerce → Activity → Event) is a reminder, not a checklist the app enforces.

Claiming provinces, clearing provinces and similar map changes stay in the **States/Provinces editors**; the kingdom sheet records the story, not the map geometry.

### Settlement building

Open a settlement from either place:

- **Kingdom Sheet → Settlements → pencil** in the burg's row;
- **Burg editor → Kingdom settlement → Manage**.

The **Settlement Editor** contains:

- a **Growth card**: title, inline green/red condition pills (kingdom level, block fill, Overcrowding) and a **Grow** button — or **Force Grow** when a condition is unmet;
- a split area: the left side holds the **Infrastructure card** (add/remove rows for grid-wide structures and border walls/bridges, with a None row when empty) and the **Buildings card** (a compact 3×3-block grid of 2×2 lots);
- a fixed-width **Info card** on the right. Empty lots are select boxes; an occupied lot shows a ℹ beside its select. The Info card says “Click on a piece of Infrastructure or Building to see its information.” until an ℹ is clicked, then lists the structure's level, traits, lots, cost, construction requirements, item bonus, effects and upgrades.

**Building is free in GM mode.** The costs, construction checks and skill requirements are informational: placing, replacing, repairing and removing a structure never spends RP or commodities, never uses an activity, and never fails a roll. The GM can put any structure in any free lots, including beyond the settlement type's usual block count. The growth checklist is likewise informational; **Grow**/Force Grow always works. The first growth to Town/City/Metropolis awards the usual milestone XP only when the checklist was actually met, so early story-driven growth does not inflate XP.

#### Building names across the two layers

The PF2e structure catalog and the PF1e burg-building catalog stay separate. The **Search buildings** box accepts either name, and the Info card lists the counterpart under **Burg organizations**:

| Kingdom structure | Burg organization building |
| :--- | :--- |
| Alchemy Laboratory | Alchemist |
| Arcanist's Tower | Caster's Tower |
| Cemetery | Graveyard |
| General Store | Shop |
| Houses | House |
| Illicit Market | Black Market |
| Keep | Fort |
| Festival Hall / Opera House | Dance Hall |
| Tavern, Dive / Popular / Luxury / World-Class | Tavern |

The Info card's **Burg building** select links the placed structure to one building in that burg's **Organizations & Buildings** editor, or creates a building from the matching PF1e template. The link is optional and keeps the records independent: each layer keeps its own costs and effects, and removing the burg building clears the link. The burg building's card shows the linked **Kingdom structure**.

Still handled as game state:

- Damaged structures stop providing their effects until repaired.
- Village → Town normally needs kingdom level 3 and all four lots of its block; Town → City level 9 and two lots in each of four blocks; City → Metropolis level 15, two lots in every block and a second grid.
- Overcrowding (fewer Residential lots than blocks with structures) still adds Unrest in the Upkeep projection.
- Structures grant **item bonuses** to kingdom checks. Identical structures stack up to the settlement type's cap; different structures take the higher bonus; overlapping settlements take the higher single-settlement bonus. Capital structures apply kingdom-wide, other settlements only within their influence radius (islands have none until bridged).

### Events

The **Events** tab is GM-facing:

- **Trigger** a chosen event from the picker or **Roll random** on the d% table.
- Resolve it with **Random roll**, **Pass** or **Fail**. Random uses the event's skill and DC; Pass/Fail applies the success/failure outcome without rolling. The printed outcome text and its structured effects still apply.
- Continuous events stay in the active list until a critical success or **End**.
- The full **Event reference** is an accordion and stays collapsed until opened.

### Saving and removing

- The kingdom lives on `state.kingdom`; settlement grids live on `burg.kingdom`. Both are saved with the map.
- **Sync from map** refreshes territory and relations without touching RP, Ruin, XP or structures.
- **Remove sheet** deletes the kingdom and its settlement grids. The map itself is unchanged.
- Locked states keep their sheet through regeneration; unlocked states are regenerated like any other state data.

---

## Organizations and buildings (Pathfinder 1e downtime)

Organizations are per-burg and separate from both kingdoms and map-wide [Factions](Factions.md). They cover a thieves' guild, an artisans' guild, a tavern with backroom crews, a cabal or a mercenary company.

Open the **Burg editor** and use the **Organizations** row: a live summary plus **Manage**. The dialog has tabs for organizations, buildings and managers; the full reference is on [Burg organizations and buildings](Burg-organizations.md).

- **14 organization templates** fill in their teams; custom organizations are allowed.
- Teams earn Pathfinder capital (gp, Goods, Influence, Labor, Magic); linking an HQ building keeps their full earnings, otherwise the team bonus is halved.
- **59 building structures** plus 6 mobile templates (ships and caravans), with rooms, furnishings, fortifications and upgrade paths.
- Managers cost a daily wage, protect against attrition and delay Capital Attrition; the Income table shows **Net Take 10** after wages.
- Create costs are Pathfinder reference values used for the 50% sale credit; they are not charged from a burg treasury.
- Like the kingdom layer, organization creation is free-form: add as many organizations, teams, buildings and rooms as the story needs without spending from a pool.

Downtime data lives on `burg.downtime` and is saved with the map. Locked burgs keep it through regeneration; removing a burg removes its content.

---

## Quick workflows

**Start a kingdom**

1. States editor → kingdom pencil → **Found Kingdom**.
2. Review the seeded Overview; adjust charter, government, heartland and free boosts.
3. Open **Territory** and check which provinces are cleared and what they produce; add improvements freely from the row.
4. Open **Turn** to read the projection and the phase guide, then use **Events** when the story calls for one.

**Build up a capital**

1. Kingdom Sheet → **Settlements** → pencil on the capital.
2. Set borders and infrastructure, then place any structures the story needs — they are free; costs are reference only.
3. Watch Consumption, storage and Overcrowding in the header.
4. Fill the block, then use **Grow** to advance the settlement type (the checklist shows when milestone XP applies).

**Run a local guild**

1. Burg editor → **Organizations** → add a Thieves' Guild.
2. Link a Guildhall as its HQ.
3. Add teams and managers and review the organization's Income table.

---

## Related pages

- [Burg organizations and buildings](Burg-organizations.md) — the full PF1e downtime reference.
- [User Interface](User-Interface.md) — the map editors, including States and Provinces.
- Repository design notes: `docs/architecture/kingdom-sheet.md`, `docs/plans/kingdom-sheet.md`, `docs/plans/kingmaker-kingdom-rules.md` and `docs/plans/pathfinder-burg-organizations.md`.