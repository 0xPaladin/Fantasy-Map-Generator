# Plan — Pathfinder 1e Burg Organizations, Teams, and Buildings

**Created:** 2026-12-01
**Status:** Phase 6 complete — managers and upkeep landed
**Branch:** `pathfinder`
**Source Reference:** *Pathfinder Roleplaying Game: Ultimate Campaign* (Downtime: Buildings, Organizations, & Teams)

---

## 1. Executive Summary & Locked-In Decisions

Azgaar's Fantasy Map Generator models sovereign polities (`pack.states`), settlements (`pack.burgs`), and macro world-scale organizations (`pack.factions`). However, tabletop campaigns and settlement-level worldbuilding often focus on **local organizations and physical properties operating inside a single burg**—such as a local Thieves' Guild operating out of a Guildhall, a Tavern running backroom Scofflaws, an Artisans' Guild, a Cabal in a Caster's Tower, or a Mercenary Company billeted in a Barracks.

This plan introduces a **Burg-level Pathfinder 1e Downtime system (`burg.downtime`)** allowing users to create and customize **Organizations** (composed of **Teams**) and **Buildings** (composed of **Rooms**) directly within any **Burg**, complete with Pathfinder's building-team earnings synergy, capital generation (`gp`, `Goods`, `Influence`, `Labor`, `Magic`), upgrades, and optional synchronization with FMG's Burg Economy ledger.

### Locked-In Design Decisions

1. **Dedicated Burg-Level System (`burg.downtime` on `Burg`)**:
   - Stored directly on each `Burg` in `pack.burgs` (serialized automatically in `.map` saves as part of `pack.burgs`, and preserved on locked burgs during regeneration).
   - Separate from macro world-scale `pack.factions`: this is a settlement-local Pathfinder 1e Downtime management system accessed from the **Burg Editor** (`src/controllers/political/burgs/burg-editor.ts`).
2. **Templates + Constituent Room & Team Customization**:
   - **Organizations & Teams**: Users can create an organization from any of the **14 Standard Organizations** (*Artisans' Guild, Bounty Hunters, Brute Squad, Cabal, Caravan Crew, Cult, Entourage, Fight Club, Hunting Party, Mercenary Company, Ship Crew, Theater Company, Thieves' Guild, Vagabonds*)—which pre-populates its constituent **Teams** from the **22 Standard Teams** catalog—or create a custom organization from scratch, and then freely **add, upgrade, or remove** individual Teams.
   - **Buildings & Rooms**: Users can construct or assign a building from any of the **59 Standard Buildings** (*Academy* through *Waterfront*)—which pre-populates its constituent **Rooms** (including room augmentations like *Furnishings* and *Fortification*)—or build a custom structure from scratch, and then freely **add, upgrade, or remove** individual Rooms.
3. **Building + Team Synergy Engine**:
   - **Rooms** already factor basic, unskilled employee wages into their listed `Earnings` bonus.
   - **Teams** represent specialized staff whose full `Earnings` bonus assumes they work in or from a building owned by the organization in that burg:
     - **With an associated Building** (`organization.buildingIds` linking to one or more `BurgBuilding` entries in the same burg): Both the building's rooms and the organization's teams keep **100% of their Earnings bonuses**, and **they stack**.
     - **Without a Building**: Each team's `Earnings` bonus is **halved (rounded down)** (`Math.floor(team.earningsBonus / 2)`).
   - **Private / Non-Income Toggle**: Any building or organization can be marked as strictly private (`private?: boolean`), generating `0` capital earnings.
4. **PF1e Downtime Capital & Earnings Engine + Optional FMG Burg Economy Sync**:
   - Tracks the 5 Pathfinder capital types: **`gp`**, **`Goods`**, **`Influence`**, **`Labor`**, and **`Magic`**.
   - Users can assign each room's and team's earnings toward one of its valid capital types (defaulting to `gp`, or its first valid type such as `Influence` for `Lackeys`) and compute daily income via **Take 10** (`(10 + totalGpModifier) / 10` gp/day) or **Roll `1d20`** (`(1d20 + modifier) / 10` for `gp`; threshold `20 = 2`, `30 = 3`, `40 = 4`, `+1` per `10` points after `40` for `Goods`/`Influence`/`Labor`/`Magic`, paying the Earned Cost per point).
   - **Optional FMG Burg Economy Sync (`syncToEconomy?: boolean`)**: When enabled on an organization, its Take-10 net daily `gp` earnings write a named line (e.g., `Downtime: <Org Name>`) into the host burg's adjustments (`burg.adjustments` or `burg.simAdjustments`), connecting Pathfinder downtime establishments directly to FMG's Burg Economy ledger (`BurgEconomyOverview`).

```mermaid
flowchart LR
    BE["Burg Editor"] -->|"Manage"| BOE["Burg Organizations & Buildings Dialog"]
    BOE -->|"Mutates"| BD["BurgDowntime Model"]
    BD -->|"Reads"| CAT["PF1e Downtime Catalogs<br/>(22 Teams, 14 Orgs, Rooms, 59 Buildings)"]
    BD -->|"Persists on"| BURG["burg.downtime<br/>(pack.burgs)"]
    BD -->|"Synergy Engine"| SYN["Linked Building -> 100% Team + Room<br/>No Building -> floor(Team / 2)"]
    BD -.->|"Optional syncToEconomy"| ECON["Burg Economy Adjustments<br/>(gp/day)"]
```

---

## 2. Pathfinder 1e Mechanics & Reference Catalogs (`src/data/pathfinder-downtime.ts`)

### 2.1. Capital Costs & Check Conversion Rules

| Capital Type | Purchase Cost (Create) | Earned Cost (When Generated) | Daily Check Conversion |
| :--- | :--- | :--- | :--- |
| **gp** | `1 gp` | — | `result / 10` gp (Take 10 or `1d20 + modifier`) |
| **Goods** | `20 gp` | `10 gp` | `floor(result / 10)` if `result >= 20`, else `0` (pay `10 gp` per point earned) |
| **Influence** | `30 gp` | `15 gp` | `floor(result / 10)` if `result >= 20`, else `0` (pay `15 gp` per point earned) |
| **Labor** | `20 gp` | `10 gp` | `floor(result / 10)` if `result >= 20`, else `0` (pay `10 gp` per point earned) |
| **Magic** | `100 gp` | `50 gp` | `floor(result / 10)` if `result >= 20`, else `0` (pay `50 gp` per point earned) |

> Every standard Room, Building, Team, and Organization's gp Create cost equals `20 * goods + 30 * influence + 20 * labor + 100 * magic`.

### 2.2. All 22 Standard Teams (`PF_TEAMS_CATALOG`)

Each entry defines `id`, `name`, `earningsTypes` (`DowntimeCapitalType[]`), `earningsBonus`, `createCost` (`{ goods, influence, labor, magic, gp }`), `timeDays`, `sizePeople`, `minLevel`, `upgradesFrom`, `upgradesTo`, and `description`:

| ID | Name | Earnings | Create Cost (G / I / L / M / gp) | Time | Size | Min Lvl | Upgrades From → To |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `acolyte` | Acolyte | `gp, Inf, Magic +4` | `2 / 2 / 2 / 3 (440 gp)` | `3d` | `1` | `1` | — → `priest, sage` |
| `apprentice` | Apprentice | `gp, Inf, Magic +4` | `2 / 2 / 1 / 4 (520 gp)` | `3d` | `1` | `1` | — → `mage, sage` |
| `archers` | Archers | `gp, Inf, Labor +6` | `4 / 3 / 7 / 0 (310 gp)` | `4d` | `5` | `1` | `soldiers` → `elite_archers` |
| `bureaucrats` | Bureaucrats | `gp, Inf +4` | `2 / 4 / 2 / 0 (200 gp)` | `2d` | `5` | `1–3` | `scofflaws, soldiers` → — |
| `cavalry` | Cavalry | `gp, Inf, Labor +7` | `8 / 3 / 8 / 0 (410 gp)` | `6d` | `5` | `3` | `elite_soldiers, soldiers` → `cavalry_archers` |
| `cavalry_archers` | Cavalry Archers | `gp, Inf, Labor +8` | `9 / 3 / 10 / 0 (470 gp)` | `7d` | `5` | `3` | `cavalry, elite_archers` → — |
| `craftspeople` | Craftspeople | `gp, Goods, Labor +4` | `3 / 2 / 4 / 0 (200 gp)` | `2d` | `3` | `4` | — → — |
| `cutpurses` | Cutpurses | `gp, Goods, Labor +3` | `0 / 3 / 1 / 0 (110 gp)` | `1d` | `5` | `1` | — → `robbers` |
| `driver` | Driver | `gp, Goods, Labor +2` | `2 / 1 / 1 / 0 (90 gp)` | `0d` | `1` | `1` | `laborers` → `lackeys` |
| `elite_archers` | Elite Archers | `gp, Inf, Labor +7` | `5 / 4 / 8 / 0 (380 gp)` | `6d` | `5` | `3` | `archers, elite_soldiers` → `cavalry_archers` |
| `elite_guards` | Elite Guards | `gp, Inf, Labor +4` | `3 / 1 / 4 / 0 (170 gp)` | `2d` | `5` | `3` | `guards` → `elite_soldiers` |
| `elite_soldiers` | Elite Soldiers | `gp, Inf, Labor +6` | `5 / 3 / 7 / 0 (330 gp)` | `5d` | `5` | `3` | `elite_guards, soldiers` → `cavalry, elite_archers` |
| `guards` | Guards | `gp, Inf, Labor +2` | `2 / 0 / 3 / 0 (100 gp)` | `1d` | `5` | `1` | `laborers` → `elite_guards, soldiers` |
| `laborers` | Laborers | `gp, Labor +2` | `0 / 1 / 2 / 0 (70 gp)` | `0d` | `5` | `1` | — → `driver, guards, lackeys, sailors, scofflaws` |
| `lackeys` | Lackeys | `Inf, Labor +2` | `1 / 2 / 2 / 0 (120 gp)` | `1d` | `5` | `1` | `driver, laborers` → — |
| `mage` | Mage | `gp, Inf, Magic +7` | `3 / 2 / 2 / 8 (960 gp)` | `7d` | `1` | `3` | `apprentice` → — |
| `priest` | Priest | `gp, Inf, Magic +7` | `3 / 3 / 3 / 6 (810 gp)` | `7d` | `1` | `3` | `acolyte` → — |
| `robbers` | Robbers | `gp, Goods, Inf +4` | `1 / 4 / 3 / 0 (200 gp)` | `3d` | `5` | `3` | `cutpurses` → — |
| `sage` | Sage | `gp, Inf +5` | `5 / 2 / 2 / 0 (200 gp)` | `4d` | `1` | `3` | `acolyte, apprentice` → — |
| `sailors` | Sailors | `gp, Goods, Labor +2` | `1 / 1 / 2 / 0 (90 gp)` | `0d` | `5` | `2` | `laborers` → — |
| `scofflaws` | Scofflaws | `gp, Goods, Inf +2` | `0 / 3 / 2 / 0 (130 gp)` | `1d` | `5` | `1` | `laborers` → `bureaucrats` |
| `soldiers` | Soldiers | `gp, Inf, Labor +5` | `3 / 2 / 5 / 0 (220 gp)` | `2d` | `5` | `1` | `guards` → `archers, bureaucrats, cavalry, elite_soldiers` |

> Note on `minLevel`: Used as an informational display and optional Leadership Score Cap check (`character level + Cha mod >= team.minLevel`). Teams have `0` daily gp wages (routine upkeep and replacements are factored into their upfront Create cost).

### 2.3. All 14 Standard Organizations (`PF_ORGANIZATIONS_CATALOG`)

| ID | Name | Create Cost | Constituent Teams | Recommended Buildings |
| :--- | :--- | :--- | :--- | :--- |
| `artisans_guild` | Artisans' Guild | `8 G, 10 I, 14 L (740 gp)` | `1× bureaucrats, 2× craftspeople, 2× laborers` | `guildhall`, `exotic_artisan`, `smithy`, `tannery` |
| `bounty_hunters` | Bounty Hunters | `8 G, 8 I, 10 L (600 gp)` | `1× archers, 1× bureaucrats, 1× driver` | `jail`, `barracks`, `watchtower` |
| `brute_squad` | Brute Squad | `7 G, 8 I, 13 L (640 gp)` | `1× robbers, 2× soldiers` | `tavern`, `black_market`, `barracks` |
| `cabal` | Cabal | `16 G, 12 I, 8 L, 24 M (3,240 gp)` | `4× apprentice, 1× mage, 1× sage` | `casters_tower`, `magical_academy`, `library` |
| `caravan_crew` | Caravan Crew | `6 G, 3 I, 7 L (350 gp)` | `2× driver, 1× guards, 1× laborers` | `stable`, `inn`, `trade_shop` |
| `cult` | Cult | `15 G, 11 I, 17 L, 18 M (2,770 gp)` | `4× acolyte, 2× guards, 1× priest` | `shrine`, `temple`, `monastery`, `cathedral` |
| `entourage` | Entourage | `6 G, 9 I, 7 L (530 gp)` | `1× bureaucrats, 1× driver, 2× lackeys` | `mansion`, `noble_villa`, `palace` |
| `fight_club` | Fight Club | `5 G, 7 I, 10 L (510 gp)` | `1× driver, 1× guards, 1× laborers, 1× lackeys, 1× scofflaws` | `arena`, `tavern`, `dance_hall` |
| `hunting_party` | Hunting Party | `5 G, 6 I, 11 L (500 gp)` | `1× archers, 1× laborers, 1× lackeys` | `stable`, `inn`, `house` |
| `mercenary_company` | Mercenary Company | `18 G, 13 I, 25 L, 6 M (1,850 gp)` | `1× elite_archers, 2× elite_soldiers, 1× priest` | `barracks`, `fort`, `garrison` |
| `ship_crew` | Ship Crew | `1 G, 2 I, 4 L (160 gp)` | `1× laborers, 1× sailors` | `pier`, `waterfront` |
| `theater_company` | Theater Company | `15 G, 17 I, 13 L, 20 M (3,070 gp)` | `5× apprentice, 1× bureaucrats, 1× craftspeople, 1× laborers` | `theater`, `dance_hall`, `bardic_college` |
| `thieves_guild` | Thieves' Guild | `4 G, 15 I, 12 L (770 gp)` | `2× cutpurses, 1× robbers, 1× scofflaws, 1× soldiers` | `guildhall`, `black_market`, `tavern` |
| `vagabonds` | Vagabonds | `10 G, 13 I, 13 L, 7 M (1,550 gp)` | `1× acolyte, 1× apprentice, 1× cutpurses, 2× driver, 1× guards, 1× laborers, 1× scofflaws` | `tavern`, `inn`, `tenement` |

### 2.4. All Rooms & Augmentations (`PF_ROOMS_CATALOG`)

Complete table of all 78 Pathfinder 1e Downtime rooms (`Alchemy Lab` – `Workstation`, plus `Cargo`) plus the 2 room augmentations (`Furnishings`, `Fortification`), 80 catalog entries in total:

| ID | Name | Earnings | Create Cost (G / I / L / M / gp) | Time | Size | Upgrades From → To | Benefit |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `alchemy_lab` | Alchemy Lab | `gp, Goods, Magic +10` | `8 / 1 / 5 / 1 (390 gp)` | `16d` | `8–16 sq.` | — → — | Counts as alchemist's lab (up to 3 users) |
| `altar` | Altar | `Inf +3` | `2 / 1 / 2 / 1 (210 gp)` | `4d` | `2–8 sq.` | — → — | Permanent fixture for *consecrate* |
| `animal_pen` | Animal Pen | `gp, Goods, Labor +8` | `6 / 1 / 5 / 0 (250 gp)` | `16d` | `4–16 sq.` | — → `habitat` | Houses 1 Large, 2 Medium, 4 Small, or 8 Tiny creatures |
| `armory` | Armory | `None` | `9 / 3 / 6 / 0 (390 gp)` | `16d` | `5–15 sq.` | — → — | Equips 1 Bunks or Guard Post, hastens donning armor |
| `artisans_workshop` | Artisan's Workshop | `gp, Goods, Inf +10` | `9 / 0 / 9 / 0 (360 gp)` | `20d` | `8–16 sq.` | — → — | Masterwork artisan's tools for one Craft skill (up to 3 users) |
| `auditorium` | Auditorium | `gp, Inf +15` | `19 / 1 / 25 / 0 (910 gp)` | `40d` | `40–100 sq.` | `ballroom` → — | `+2` Perform checks in room |
| `ballroom` | Ballroom | `gp, Inf +10` | `19 / 0 / 19 / 0 (760 gp)` | `40d` | `40–60 sq.` | `common_room` → `auditorium` | `+2` Perform checks in room |
| `bar` | Bar | `gp, Inf +10` | `6 / 1 / 5 / 0 (250 gp)` | `16d` | `10–20 sq.` | — → — | `+1` Diplomacy to gather info for 24 hrs after 1 hr spent here |
| `bath` | Bath | `gp, Inf +3` | `3 / 1 / 2 / 0 (130 gp)` | `8d` | `3–6 sq.` | `sauna` → — | `+2` Fort save vs. ongoing disease after 1 hr |
| `battle_ring` | Battle Ring | `gp, Inf +15` | `18 / 4 / 16 / 0 (800 gp)` | `40d` | `40–100 sq.` | — → `sports_field` | 1 contestant/day gets `+2` Intimidate & performance combat in settlement |
| `bedroom` | Bedroom | `gp, Inf +3` | `8 / 0 / 7 / 0 (300 gp)` | `20d` | `4–8 sq.` | — → — | Sleeps 1–2 people |
| `bell_tower` | Bell Tower | `capital +1` *(of building's type)* | `11 / 3 / 7 / 0 (450 gp)` | `28d` | `9–25 sq.` | — → — | Heard 1 mile away |
| `book_repository` | Book Repository | `gp, Inf +8` | `8 / 2 / 7 / 1 (460 gp)` | `16d` | `4–12 sq.` | — → `magical_repository` | `+3` to one chosen Knowledge check after 1 hr study |
| `brewery` | Brewery | `gp, Inf +10` | `9 / 2 / 7 / 0 (380 gp)` | `24d` | `12–24 sq.` | — → — | Beer/ale brewing, winemaking, or distilling |
| `bunks` | Bunks | `gp, Labor +8` | `7 / 4 / 7 / 0 (400 gp)` | `24d` | `15–35 sq.` | — → `lodging` | Sleeps up to 10 people |
| `burial_ground` | Burial Ground | `gp, Inf +4` | `4 / 3 / 4 / 1 (350 gp)` | `8d` | `20–30 sq.` | — → `crypt` | Prevents or creates undead (*consecrate* for +200 gp) |
| `cargo` | Cargo | `gp, Goods, Inf +10` | `8 / 2 / 8 / 0 (380 gp)` | `16d` | `10–30 sq.` | — → — | Holds trade goods and cargo on a ship or caravan |
| `cell` | Cell | `None` | `5 / 0 / 4 / 0 (180 gp)` | `16d` | `1–9 sq.` | — → — | Holds 1–4 captives |
| `ceremonial_room` | Ceremonial Room | `any +10` | `16 / 2 / 15 / 5 (1,180 gp)` | `40d` | `40–100 sq.` | `common_room` → `throne_room` | `+1` Bluff, Diplomacy, Intimidate during event |
| `classroom` | Classroom | `any +8` | `6 / 1 / 5 / 0 (250 gp)` | `14d` | `5–20 sq.` | — → — | Teaching & lecture hall |
| `clockwork_shop` | Clockwork Shop | `gp, Goods, Labor +10` | `9 / 0 / 9 / 0 (360 gp)` | `20d` | `8–16 sq.` | — → — | Masterwork tools for Craft (clockwork) (up to 3 users) |
| `common_room` | Common Room | `gp, Inf +7` | `7 / 0 / 8 / 0 (300 gp)` | `16d` | `10–30 sq.` | — → `ballroom, ceremonial_room, throne_room` | General gathering & dining hall |
| `confessional` | Confessional | `None` | `2 / 0 / 3 / 0 (100 gp)` | `4d` | `2–4 sq.` | — → — | `+4` Stealth to hide from adjoining room |
| `courtyard` | Courtyard | `capital +5` *(of building's type)* | `4 / 0 / 5 / 0 (180 gp)` | `24d` | `20–40 sq.` | — → — | Open-air central yard |
| `crypt` | Crypt | `gp, Inf, Magic +5` | `5 / 3 / 5 / 2 (490 gp)` | `16d` | `8–30 sq.` | `burial_ground` → — | Doubles duration of corpse-preserving spells |
| `defensive_wall` | Defensive Wall | `None` | `5 / 2 / 5 / 0 (260 gp)` | `12d` | `20–40 sq.` | — → — | 10-ft wooden wall (Climb DC 14); double price for 20-ft stone (Climb DC 20) |
| `dock` | Dock | `gp, Goods, Inf, Labor +12` | `7 / 2 / 6 / 0 (320 gp)` | `20d` | `10–30 sq.` | — → — | Mooring for boats & ships |
| `dojo` | Dojo | `gp, Inf, Labor +8` | `7 / 1 / 7 / 0 (310 gp)` | `20d` | `15–30 sq.` | — → — | Training facility for training/retraining (up to 10 people) |
| `drawbridge` | Drawbridge | `None` | `8 / 2 / 5 / 0 (320 gp)` | `6d` | `4–8 sq.` | — → — | Hardness 5, 40 hp |
| `escape_route` | Escape Route | `None` | `9 / 0 / 9 / 0 (360 gp)` | `16d` | `6–12 sq.` | `secret_room` → — | Concealed exit from the building |
| `false_front` | False Front | `gp, Goods +2` | `4 / 1 / 4 / 0 (190 gp)` | `12d` | `10–20 sq.` | — → `storage` | `+5` Perception & Sense Motive DCs to spot true nature |
| `farmland` | Farmland | `gp, Goods +10` | `15 / 0 / 15 / 0 (600 gp)` | `20d` | `60–100 sq.` | — → — | Cultivated crops or pasture |
| `forge` | Forge | `gp, Goods +10` | `9 / 1 / 8 / 0 (370 gp)` | `20d` | `8–16 sq.` | — → — | Masterwork artisan's tools for smithing (up to 3 users) |
| `game_room` | Game Room | `gp +10` *(+5 if legal only)* | `8 / 0 / 7 / 0 (300 gp)` | `16d` | `10–20 sq.` | — → — | `Crime +1, Danger +10` (0 if legal only) |
| `garden` | Garden | `gp, Goods +8` | `5 / 0 / 4 / 0 (180 gp)` | `12d` | `10–20 sq.` | — → `greenhouse` | Herbs, flowers, or vegetables |
| `gatehouse` | Gatehouse | `None` | `15 / 3 / 12 / 0 (630 gp)` | `40d` | `8–12 sq.` | `gauntlet, guard_post` → — | Defenders get `+1` initiative & Perception |
| `gauntlet` | Gauntlet | `None` | `4 / 0 / 4 / 0 (160 gp)` | `10d` | `4–8 sq.` | — → `gatehouse` | Defenders get improved cover |
| `greenhouse` | Greenhouse | `gp, Goods, Inf +12` | `8 / 0 / 7 / 0 (300 gp)` | `16d` | `10–20 sq.` | `garden` → — | Year-round exotic plant cultivation |
| `guard_post` | Guard Post | `gp, Goods +4` | `7 / 2 / 6 / 0 (320 gp)` | `20d` | `6–10 sq.` | `tollbooth` → `gatehouse` | Defenders get `+1` initiative & Perception |
| `habitat` | Habitat | `gp, Inf +12` | `18 / 3 / 17 / 0 (790 gp)` | `40d` | `40–60 sq.` | `animal_pen, stall` → — | Houses exotic creatures or beasts |
| `hatchery` | Hatchery | `gp, Goods +5` | `4 / 1 / 3 / 0 (170 gp)` | `10d` | `2–6 sq.` | — → — | Incubates eggs / small animals |
| `infirmary` | Infirmary | `gp, Inf +8` | `6 / 1 / 6 / 1 (370 gp)` | `16d` | `4–12 sq.` | — → — | Counts as healer's kit for up to 2 healers |
| `kitchen` | Kitchen | `gp, Goods +4` | `4 / 0 / 4 / 0 (160 gp)` | `12d` | `2–6 sq.` | — → — | Food preparation |
| `labyrinth` | Labyrinth | `gp, Inf +5` | `15 / 0 / 15 / 0 (600 gp)` | `30d` | `40–100 sq.` | — → — | Maze defenses & confusion |
| `laundry` | Laundry | `gp, Goods +3` | `3 / 0 / 3 / 0 (120 gp)` | `8d` | `2–6 sq.` | — → — | `+1` Fort save vs. contracting disease in settlement |
| `lavatory` | Lavatory | `None` | `3 / 0 / 3 / 0 (120 gp)` | `4d` | `1–4 sq.` | `shack` → — | `+2` Fort save vs. contracting disease in settlement |
| `leather_workshop` | Leather Workshop | `gp, Goods +10` | `7 / 1 / 7 / 0 (310 gp)` | `16d` | `4–10 sq.` | — → — | Masterwork tools for leatherworking (up to 3 users) |
| `lodging` | Lodging | `gp +12` | `10 / 1 / 10 / 0 (430 gp)` | `30d` | `20–35 sq.` | `bunks` → — | Private rooms for up to 10 people |
| `magical_repository` | Magical Repository | `gp, Inf, Magic +12` | `9 / 3 / 8 / 3 (730 gp)` | `20d` | `4–12 sq.` | `book_repository` → — | `+3` Knowledge (arcana) & Spellcraft (1 hr study), `+1` spell research/crafting |
| `mill_room` | Mill Room | `gp, Goods +8` | `8 / 0 / 7 / 0 (300 gp)` | `20d` | `20–30 sq.` | — → — | Cuts lumber or grinds grain |
| `nursery` | Nursery | `gp, Inf +6` | `6 / 1 / 5 / 0 (250 gp)` | `14d` | `8–16 sq.` | — → — | Childcare & infant quarters |
| `observation_dome` | Observation Dome | `gp, Inf, Magic +5` | `8 / 0 / 9 / 1 (440 gp)` | `20d` | `10–20 sq.` | — → — | `+2` Knowledge (geography, nature, planes) about heavens (1 hr study) |
| `office` | Office | `None` | `3 / 0 / 3 / 0 (120 gp)` | `8d` | `2–5 sq.` | `storage` → — | Desk, ledger, and administrative workspace |
| `pit` | Pit | `gp, Labor +1` | `1 / 0 / 1 / 0 (40 gp)` | `2d` | `1–5 sq.` | — → — | Excavated pit for waste, hides, or holding |
| `printer` | Printer | `gp, Goods, Inf, Labor +8` | `9 / 2 / 7 / 0 (380 gp)` | `20d` | `5–16 sq.` | `scriptorium` → — | Masterwork artisan's tools for writing/printing (up to 3 users) |
| `reliquary` | Reliquary | `gp, Inf +5` | `4 / 0 / 4 / 1 (260 gp)` | `12d` | `1–4 sq.` | — → `vault` | `+1` Knowledge (religion) on stored relics |
| `reservoir_system` | Reservoir System *(wilderness)* | `gp, Inf, Labor +10` | `10 / 0 / 10 / 0 (400 gp)` | `40d` | `25–50 sq.` | — → — | Interconnected water storage for plumbing / drought |
| `sanctum` | Sanctum | `None` | `2 / 1 / 1 / 1 (190 gp)` | `6d` | `1–4 sq.` | — → — | `+1` Will save after 4 hrs prayer/meditation |
| `sauna` | Sauna | `gp, Inf +3` | `3 / 0 / 3 / 0 (120 gp)` | `8d` | `2–5 sq.` | — → `bath` | `+1` vs. ongoing disease & negative levels (24 hrs after 1 hr) |
| `scriptorium` | Scriptorium | `gp, Goods, Inf, Labor, Magic +5` | `7 / 2 / 6 / 0 (320 gp)` | `16d` | `5–16 sq.` | — → `printer` | Masterwork tools for writing (up to 3 users) |
| `scrying_room` | Scrying Room | `gp, Inf +2` | `6 / 1 / 5 / 3 (550 gp)` | `16d` | `4–16 sq.` | — → — | `+1` DC for *scrying* / *locate creature* |
| `secret_room` | Secret Room | `None` | `5 / 0 / 6 / 0 (220 gp)` | `16d` | `6–10 sq.` | `vault` → `escape_route` | Concealed room/passage (DC 20 Perception) |
| `sewer_access` | Sewer Access | `None` | `2 / 1 / 2 / 0 (110 gp)` | `4d` | `4–6 sq.` | — → — | Sewer Escape Route; connects Lavatories for `+2` Fort vs. disease |
| `shack` | Shack | `None` | `3 / 0 / 2 / 0 (100 gp)` | `3d` | `2–4 sq.` | — → `lavatory, storage` | Basic wooden shelter |
| `sitting_room` | Sitting Room | `Inf +4` | `12 / 0 / 12 / 0 (480 gp)` | `24d` | `6–10 sq.` | — → — | Bonus on Bluff, Diplomacy, Intimidate, Knowledge (local), Perform |
| `sports_field` | Sports Field | `gp, Inf +10` | `17 / 3 / 18 / 0 (790 gp)` | `20d` | `40–100 sq.` | `battle_ring` → — | Outdoor athletics, jousting, or war games venue |
| `stall` | Stall | `gp, Goods, Labor +8` | `6 / 1 / 5 / 0 (250 gp)` | `16d` | `6–16 sq.` | — → `habitat` | Houses 1–2 Large domestic mounts |
| `statue` | Statue | `gp, Inf +1` | `1 / 0 / 2 / 0 (60 gp)` | `2d` | `1–9 sq.` | — → — | Public memorial or art display |
| `storage` | Storage | `gp +2` | `3 / 0 / 3 / 0 (120 gp)` | `8d` | `4–8 sq.` | `false_front, shack` → `office, vault` | Secure storage with average lock |
| `storefront` | Storefront | `capital +5` *(of building's type)* | `5 / 1 / 3 / 0 (190 gp)` | `12d` | `2–4 sq.` | — → — | Retail counter, ledger, and shelves |
| `summoning_chamber` | Summoning Chamber | `Magic +3` | `11 / 4 / 10 / 5 (1,040 gp)` | `28d` | `6–16 sq.` | — → — | `+3` Knowledge (planes) and Cha/Diplomacy/Intimidate with called/summoned creatures |
| `throne_room` | Throne Room | `Inf +15` | `25 / 5 / 25 / 5 (1,650 gp)` | `40d` | `40–80 sq.` | `ceremonial_room, common_room` → — | `+1` Bluff, Diplomacy, Intimidate, Knowledge (local), Perform for 24 hrs after 1 hr audience |
| `tollbooth` | Tollbooth | `gp, Goods +4` | `2 / 1 / 2 / 0 (110 gp)` | `6d` | `2–4 sq.` | — → `guard_post` | Road/bridge fee checkpoint |
| `torture_chamber` | Torture Chamber | `None` | `7 / 3 / 5 / 0 (330 gp)` | `20d` | `6–16 sq.` | — → — | Bonus on Intimidate checks |
| `trophy_room` | Trophy Room | `gp, Inf +5` | `6 / 1 / 5 / 0 (250 gp)` | `16d` | `4–20 sq.` | — → — | Displays monster trophies and treasures |
| `vault` | Vault | `None` | `8 / 0 / 7 / 0 (300 gp)` | `16d` | `4–8 sq.` | `reliquary, storage` → `secret_room` | Iron door with good lock for valuables/artifacts |
| `war_room` | War Room | `None` | `8 / 0 / 7 / 0 (300 gp)` | `16d` | `4–12 sq.` | — → — | Planning bonus applies to two skill checks instead of one |
| `workstation` | Workstation | `gp, Goods, Inf +8` | `8 / 0 / 7 / 0 (300 gp)` | `16d` | `8–16 sq.` | — → — | Masterwork artisan's tools for one Craft/Profession (up to 3 users) |
| `furnishings` | Furnishings *(Augmentation)* | `+5` *(to augmented room)* | `9 / 0 / 6 / 0 (300 gp)` | `20d` | `room` | — → — | Luxury decor adding +5 to room's capital check |
| `fortification` | Fortification *(Augmentation)* | `None` | `8 / 0 / 7 / 0 (300 gp)` | `30d` | `room` | — → — | `+2` wall hardness, strong wooden doors (hardness 5, 20 hp), fire resistance 5 |

> **Phase 1 verification note**: The source summary lists `Labyrinth` at `370 gp`, but its `15 Goods + 15 Labor` components total `600 gp` by the create-cost formula. The catalog uses `600 gp`; this is also the value that makes `Noble Villa` and `Palace` balance against their reference costs. The test suite verifies every building's room sum, including Furnishings and Fortification.

### 2.5. All 59 Standard Buildings (`PF_BUILDINGS_CATALOG`)

Complete table of all 59 Standard Buildings from *Ultimate Campaign*, encoded with `id`, `name`, `description`, `rooms` (`{ roomId, count, furnished?, fortified? }[]`), and `referenceCost`:

| ID | Name | Create Cost (G / I / L / M / gp) | Component Rooms | Description |
| :--- | :--- | :--- | :--- | :--- |
| `academy` | Academy | `120 / 16 / 109 / 3 (5,360 gp)` | `1 alchemy_lab, 2 bath, 1 bedroom, 1 bell_tower, 1 book_repository, 1 bunks, 2 classroom, 1 common_room, 1 courtyard, 1 greenhouse, 1 kitchen, 1 lavatory, 1 observation_dome, 2 office, 1 scriptorium, 1 sitting_room, 1 statue` | An institution of higher learning. |
| `alchemist` | Alchemist | `48 / 2 / 41 / 1 (1,940 gp)` | `1 alchemy_lab, 1 bedroom, 1 garden, 1 kitchen, 1 lavatory, 1 sitting_room, 1 storage, 1 storefront` | Laboratory and home for a creator of potions, poisons, and alchemical items. |
| `arena` | Arena | `109 / 20 / 96 / 1 (4,800 gp)` | `1 bar, 1 bath, 4 battle_ring, 1 game_room, 1 infirmary, 1 lavatory, 1 office, 1 storage, 1 storefront` | Large public structure for competitions, demonstrations, team sports, or bloodsports. |
| `bank` | Bank | `39 / 3 / 35 / 0 (1,570 gp)` | `1 guard_post, 2 office, 1 secret_room, 1 storefront, 2 vault` | Secure building for storing coins/valuables and making loans. |
| `bardic_college` | Bardic College | `107 / 13 / 109 / 1 (4,810 gp)` | `1 auditorium, 2 bath, 1 bedroom, 1 book_repository, 1 bunks, 2 classroom, 1 common_room, 1 courtyard, 1 kitchen, 1 lavatory, 2 office, 1 scriptorium, 1 sitting_room, 1 statue, 1 storage` | Center for artistic learning in visual/performing arts, literature, music, and lore. |
| `barracks` | Barracks | `80 / 18 / 73 / 1 (3,700 gp)` | `2 armory, 1 bedroom, 2 bunks, 1 common_room, 1 dojo, 1 guard_post, 1 infirmary, 1 kitchen, 1 lavatory, 1 office, 1 storage` | Building to house guards, militias, or other military forces. |
| `black_market` | Black Market | `53 / 6 / 48 / 0 (2,200 gp)` | `1 armory, 1 cell, 1 escape_route, 1 false_front, 1 guard_post, 1 office, 1 secret_room, 1 storage, 1 vault` | Secret shop that buys and sells shady, dangerous, and illicit wares. |
| `brewery` | Brewery | `36 / 3 / 32 / 0 (1,450 gp)` | `1 bar, 1 brewery, 1 kitchen, 1 office, 2 storage, 1 workstation` | Building for beer/ale brewing, winemaking, or distilling. |
| `bureau` | Bureau | `55 / 6 / 52 / 1 (2,420 gp)` | `1 book_repository, 1 lavatory, 4 office, 2 scriptorium, 1 sitting_room, 2 storage` | Large warren of offices for clerks and record-keepers. |
| `casters_tower` | Caster's Tower | `88 / 9 / 81 / 11 (4,750 gp)` | `1 artisans_workshop, 1 bath, 1 bedroom, 1 cell, 1 ceremonial_room, 1 kitchen, 1 lavatory, 1 magical_repository, 1 office, 1 scriptorium, 1 scrying_room, 1 sitting_room, 1 storage` | Home and laboratory for a spellcaster. |
| `castle` | Castle | `165 / 31 / 148 / 2 (7,390 gp)` | `2 armory, 3 bedroom, 2 bunks, 1 cell, 1 courtyard, 1 crypt, 4 defensive_wall, 1 drawbridge, 1 escape_route, 1 garden, 1 gatehouse, 1 gauntlet, 1 kitchen, 1 lavatory, 1 office, 1 sitting_room, 1 stall, 2 storage` | Elaborate fortified home, noble's retreat, or heart of a settlement's defenses. |
| `cathedral` | Cathedral | `91 / 12 / 84 / 11 (4,960 gp)` | `1 altar, 1 bedroom, 1 bell_tower, 1 book_repository, 1 cell, 1 ceremonial_room, 1 confessional, 1 courtyard, 1 crypt, 1 garden, 1 office, 1 reliquary, 1 sanctum, 1 sitting_room, 1 statue, 1 storage` | Center of religious and spiritual leadership. |
| `courthouse` | Courthouse | `43 / 2 / 41 / 1 (1,840 gp)` | `1 book_repository, 2 cell, 1 common_room, 2 office, 1 sitting_room` | Building where cases are heard and disputes resolved. |
| `dance_hall` | Dance Hall | `53 / 1 / 53 / 0 (2,150 gp)` | `1 ballroom, 1 bar, 1 common_room, 1 lavatory, 1 office, 1 sitting_room, 1 storage` | Establishment for dancing, drinking, and discreet mingling. |
| `exotic_artisan` | Exotic Artisan | `44 / 1 / 41 / 0 (1,730 gp)` | `1 artisans_workshop, 1 bedroom, 1 kitchen, 1 lavatory, 1 sitting_room, 1 storage, 1 storefront` | Workshop and home for a magic item creator, fireworks maker, glassblower, etc. |
| `farm` | Farm | `53 / 1 / 50 / 0 (2,090 gp)` | `1 animal_pen, 1 bedroom, 1 farmland, 1 garden, 1 kitchen, 1 lavatory, 1 sitting_room` | A small family farm or ranch. |
| `fort` | Fort | `136 / 25 / 124 / 1 (6,050 gp)` | `2 armory, 1 bedroom, 2 bunks, 1 cell, 1 common_room (fortified), 1 courtyard, 3 defensive_wall, 1 dojo, 1 gatehouse (fortified), 1 infirmary, 1 kitchen, 1 lavatory, 1 office, 1 storage, 1 war_room` | Fortified outpost for bandits, mercenaries, soldiers, or humanoids. |
| `garrison` | Garrison | `126 / 32 / 112 / 1 (5,820 gp)` | `4 armory, 2 bedroom, 4 bunks, 1 common_room, 1 dojo, 1 guard_post, 1 infirmary, 1 kitchen, 1 lavatory, 2 office, 2 storage` | Large building to house armies, train guards, and recruit militias. |
| `granary` | Granary | `30 / 0 / 30 / 0 (1,200 gp)` | `10 storage` | A place to store grain and food. |
| `graveyard` | Graveyard | `18 / 12 / 19 / 5 (1,600 gp)` | `3 burial_ground, 1 crypt, 1 statue` | Plot of land where the dead are buried and honored. |
| `guildhall` | Guildhall | `67 / 0 / 66 / 0 (2,660 gp)` | `1 common_room, 1 kitchen, 1 lavatory, 2 office, 1 secret_room, 1 sitting_room, 2 storage, 3 workstation` | Headquarters for a guild or similar organization. |
| `herbalist` | Herbalist | `52 / 1 / 48 / 0 (2,030 gp)` | `1 artisans_workshop, 1 bedroom, 1 greenhouse, 1 kitchen, 1 lavatory, 1 sitting_room, 1 storage, 1 storefront` | Workshop and home of a gardener, healer, poisoner, or potion crafter. |
| `hospital` | Hospital | `45 / 4 / 43 / 2 (2,080 gp)` | `1 bath, 1 common_room, 2 infirmary, 1 lavatory, 1 office, 1 statue, 1 storage, 1 storefront, 1 workstation` | Building designated as a place for healing the sick. |
| `house` | House | `32 / 1 / 31 / 0 (1,290 gp)` | `1 bedroom, 1 kitchen, 1 lavatory, 1 sewer_access, 1 sitting_room, 1 storage` | Small cottage that houses up to two adults or a new family. |
| `inn` | Inn | `52 / 5 / 47 / 0 (2,130 gp)` | `1 bar, 1 bath, 1 bedroom, 1 common_room, 1 kitchen, 1 lavatory, 1 lodging, 1 stall, 1 storefront` | A place for visitors to stay and rest. |
| `jail` | Jail | `40 / 5 / 33 / 0 (1,610 gp)` | `4 cell, 1 guard_post, 1 office, 1 storage, 1 torture_chamber` | Fortified structure for confining criminals. |
| `library` | Library | `29 / 4 / 28 / 2 (1,460 gp)` | `2 book_repository, 1 common_room, 1 office, 1 storage` | Large building containing an archive of books. |
| `luxury_store` | Luxury Store | `28 / 1 / 22 / 0 (1,030 gp)` | `1 office, 1 storage, 1 storefront (furnished), 1 vault` | Shop specializing in expensive wares and luxuries. |
| `magic_shop` | Magic Shop | `40 / 1 / 33 / 1 (1,590 gp)` | `1 office, 1 reliquary, 1 storage, 1 storefront (furnished), 2 vault` | Shop specializing in magic items, spells, and magical remedies. |
| `magical_academy` | Magical Academy | `121 / 17 / 110 / 5 (5,630 gp)` | `1 alchemy_lab, 2 bath, 1 bedroom, 1 bell_tower, 1 bunks, 2 classroom, 1 common_room, 1 courtyard, 1 greenhouse, 1 kitchen, 1 lavatory, 1 magical_repository, 1 observation_dome, 2 office, 1 scriptorium, 1 sitting_room, 1 statue` | Institution for training students in the magical arts. |
| `mansion` | Mansion | `132 / 4 / 120 / 0 (5,160 gp)` | `1 bar, 1 bath, 1 bedroom (furnished), 3 bedroom, 1 escape_route, 1 kitchen, 1 laundry, 1 lavatory, 1 lodging, 1 office, 1 secret_room, 1 sitting_room (furnished), 1 sitting_room, 1 stall, 2 storage` | Huge manor housing a rich family and its servants. |
| `menagerie` | Menagerie | `200 / 33 / 188 / 0 (8,750 gp)` | `2 animal_pen, 1 courtyard, 4 defensive_wall, 1 farmland, 1 guard_post, 6 habitat, 1 hatchery, 1 kitchen, 1 lavatory, 2 office, 1 stall, 2 storage, 1 storefront` | Large park stocked with exotic animals and magical beasts. |
| `military_academy` | Military Academy | `142 / 16 / 129 / 2 (6,100 gp)` | `1 armory, 1 bath, 1 bedroom, 1 bell_tower, 1 book_repository, 1 cell, 2 classroom, 1 common_room, 1 courtyard, 1 dojo, 1 greenhouse, 1 infirmary, 1 kitchen, 1 lavatory, 1 lodging, 2 office, 1 scriptorium, 1 sitting_room, 1 statue, 1 storage, 1 war_room` | Institution dedicated to the study of war and training elite soldiers/officers. |
| `mill` | Mill | `17 / 0 / 16 / 0 (660 gp)` | `1 mill_room, 1 office, 2 storage` | Building used to cut lumber or grind grain. |
| `mint` | Mint | `49 / 2 / 45 / 0 (1,940 gp)` | `1 artisans_workshop, 1 guard_post, 1 lavatory, 1 office, 1 storage, 1 vault (fortified), 1 vault` | Secure building where coinage is minted and standard weights/measures kept. |
| `monastery` | Monastery | `58 / 15 / 53 / 6 (3,270 gp)` | `1 altar, 1 bath, 1 book_repository, 1 bunks, 1 courtyard, 1 crypt, 1 garden, 1 kitchen, 1 laundry, 1 lavatory, 1 office, 2 sanctum, 1 scriptorium` | A cloister for meditation and study. |
| `monument` | Monument | `10 / 0 / 8 / 0 (360 gp)` | `1 statue (furnished)` | Statue of a famous person, memorial, or public display of art. |
| `museum` | Museum | `47 / 5 / 43 / 1 (2,050 gp)` | `1 guard_post, 1 office, 1 reliquary, 2 statue, 2 storage, 1 storefront, 2 trophy_room, 1 vault` | Place to display modern and historical art and artifacts. |
| `noble_villa` | Noble Villa | `218 / 16 / 204 / 0 (8,920 gp)` | `1 bar, 1 bath, 1 bedroom (furnished), 3 bedroom, 2 courtyard, 4 defensive_wall, 1 escape_route, 1 garden, 1 gatehouse, 1 kitchen, 1 labyrinth, 1 laundry, 1 lavatory, 1 lodging, 2 office, 2 secret_room, 1 sitting_room (furnished), 1 sitting_room, 1 stall, 1 statue, 2 storage, 1 trophy_room, 1 vault` | Sprawling manor with luxurious grounds. |
| `observatory` | Observatory | `32 / 4 / 31 / 2 (1,580 gp)` | `1 book_repository, 1 lavatory, 1 observation_dome, 1 office, 1 scriptorium, 1 storage` | High dome or tower with optical devices for viewing the heavens. |
| `orphanage` | Orphanage | `63 / 7 / 62 / 1 (2,810 gp)` | `1 bedroom, 1 bunks, 1 classroom, 1 common_room, 1 courtyard, 1 infirmary, 1 kitchen, 1 laundry, 1 lavatory, 1 nursery, 1 office, 2 storage` | Place for taking care of a large number of orphans. |
| `palace` | Palace | `453 / 42 / 421 / 9 (19,640 gp)` | `1 altar, 1 ballroom (furnished), 1 bar, 2 bath, 2 bedroom (furnished), 4 bedroom, 1 bunks, 1 cell, 1 common_room, 2 courtyard, 1 crypt, 6 defensive_wall, 1 escape_route, 1 garden, 1 gatehouse, 2 kitchen, 1 labyrinth, 1 laundry, 2 lavatory, 2 lodging, 1 office (furnished), 1 office, 1 sanctum, 3 secret_room, 1 sitting_room (furnished), 2 sitting_room, 1 sports_field, 4 stall, 2 statue, 6 storage, 1 throne_room (furnished), 1 trophy_room, 2 vault, 1 war_room` | Grand edifice and grounds demonstrating wealth, power, and authority. |
| `pier` | Pier | `22 / 3 / 20 / 0 (930 gp)` | `1 animal_pen, 1 dock, 1 office, 2 storage` | Warehouses and workshops for docking ships and handling cargo/passengers. |
| `school` | School | `58 / 5 / 53 / 0 (2,370 gp)` | `1 bell_tower, 2 classroom, 1 common_room, 1 courtyard, 1 kitchen, 1 lavatory, 1 office, 2 storage, 1 workstation` | Place for educating children and young adults. |
| `shop` | Shop | `14 / 1 / 12 / 0 (550 gp)` | `1 lavatory, 1 office, 1 storage, 1 storefront` | A general store. |
| `shrine` | Shrine | `3 / 1 / 4 / 1 (270 gp)` | `1 altar, 1 statue` | A shrine, idol, sacred grove, or similar holy site. |
| `smithy` | Smithy | `18 / 1 / 17 / 0 (730 gp)` | `1 forge, 1 office, 2 storage` | An armorsmith, blacksmith, or weaponsmith. |
| `stable` | Stable | `42 / 3 / 39 / 0 (1,710 gp)` | `1 animal_pen, 1 farmland, 1 lavatory, 1 office, 2 stall, 1 storage` | Structure for housing or selling horses and other mounts. |
| `stockyard` | Stockyard | `42 / 4 / 37 / 0 (1,700 gp)` | `4 animal_pen, 1 lavatory, 1 office, 1 pit, 1 storage, 1 workstation` | Barns and pens where herd animals are stored and prepared for slaughterhouses. |
| `tannery` | Tannery | `20 / 1 / 20 / 0 (830 gp)` | `1 laundry, 1 lavatory, 1 leather_workshop, 1 office, 1 pit, 1 storage` | Structure where workers prepare hides and leather. |
| `tavern` | Tavern | `22 / 1 / 22 / 0 (910 gp)` | `1 bar, 1 common_room, 1 lavatory, 1 office, 1 storage` | An eating or drinking establishment. |
| `temple` | Temple | `28 / 2 / 29 / 2 (1,400 gp)` | `1 altar, 1 bedroom, 1 common_room, 1 confessional, 1 office, 1 sanctum, 1 statue, 1 storage` | Large place of worship dedicated to a deity. |
| `tenement` | Tenement | `41 / 16 / 41 / 0 (2,120 gp)` | `4 bunks, 1 kitchen, 1 lavatory, 1 office, 1 storage` | Flophouse housing a large number of people who pay low rent. |
| `theater` | Theater | `41 / 2 / 46 / 0 (1,800 gp)` | `1 auditorium, 1 lavatory, 1 office, 1 secret_room, 2 storage, 1 storefront` | Venue for entertainment such as plays, operas, and concerts. |
| `town_hall` | Town Hall | `23 / 2 / 23 / 0 (980 gp)` | `1 common_room, 1 lavatory, 1 office, 1 scriptorium, 1 storage` | Public venue for holding town meetings, with storage for town records. |
| `trade_shop` | Trade Shop | `19 / 1 / 16 / 0 (730 gp)` | `1 lavatory, 1 storage, 1 storefront, 1 workstation` | Shop front for a tradesperson such as a baker or butcher. |
| `university` | University | `94 / 10 / 88 / 2 (4,140 gp)` | `1 bath, 1 bell_tower, 1 book_repository, 2 classroom, 1 common_room, 1 courtyard, 1 greenhouse, 1 kitchen, 1 lavatory, 1 observation_dome, 2 office, 1 scriptorium, 1 sitting_room, 1 statue` | An institution of higher learning. |
| `watchtower` | Watchtower | `35 / 9 / 25 / 0 (1,470 gp)` | `1 armory, 1 bell_tower, 1 gatehouse` | A tall structure that serves as a guard post. |
| `waterfront` | Waterfront | `63 / 10 / 56 / 0 (2,680 gp)` | `2 animal_pen, 4 dock, 1 office, 4 storage, 1 workstation` | Port for waterborne arrival and departure, with shipping and shipbuilding facilities. |

### 2.6. All 11 Standard Managers (`PF_MANAGERS_CATALOG`)

Unlike Teams (whose upkeep is factored into their upfront Create cost), **Managers** are competent NPCs (typically 3rd-level) hired for a **daily gp wage** to run a building or organization in your absence. While active and paid, a Manager **prevents Business Attrition**, delays **Capital Attrition** from 1 per 7 days to **1 per 14 days**, prevents construction/recruitment delays in opposing settlements, and rolls their signature skills for downtime events:

| ID | Name | Wage (`gp/day`) | Signature Skills | Typical Role & Recommended Assignments |
| :--- | :--- | :---: | :--- | :--- |
| `abbot` | Abbot | `4` | `Diplomacy, Heal, Knowledge (local), Knowledge (religion)` | Divine spellcaster managing a **Temple**, **Cathedral**, **Monastery**, or **Cult**. |
| `captain` | Captain | `5` | `Acrobatics, Diplomacy, Knowledge (geography), Profession (sailor)` | Master sailor running a **Pier**, **Waterfront**, **Ship Crew**, or mercantile/pirate shipping operation. |
| `doctor` | Doctor | `5` | `Heal, Perception, Sense Motive, Survival` | Trained healer managing a **Hospital**, **Alchemist**, **Herbalist**, or medical organization. |
| `guildmaster_artisans` | Guildmaster (Artisans' Guild) | `3` | `Appraise, Craft (any), Diplomacy, Profession (any)` | Skilled artisan running an **Artisans' Guild**, **Guildhall**, **Smithy**, or craft workshop. |
| `guildmaster_thieves` | Guildmaster (Thieves' Guild) | `5` | `Appraise, Bluff, Disable Device, Knowledge (local)` | Criminal mastermind managing a **Thieves' Guild**, **Guildhall**, or **Black Market**. |
| `headmaster` | Headmaster | `3` | `Diplomacy, Knowledge (any two), Profession (any)` | Educator/scholar running an **Academy**, **Bardic College**, **Magical Academy**, **School**, **University**, or **Cabal**. |
| `innkeeper` | Innkeeper | `2` | `Appraise, Diplomacy, Knowledge (local)` | Hospitality manager running an **Inn**, **Tavern**, **Dance Hall**, or social club. |
| `lieutenant` | Lieutenant | `4` | `Diplomacy, Intimidate, Knowledge (engineering), Perception` | Military commander leading a **Mercenary Company**, **Brute Squad**, **Barracks**, **Fort**, or **Garrison**. |
| `smuggler` | Smuggler | `3` | `Appraise, Bluff, Knowledge (local), Sleight of Hand` | Illicit merchant running a **Black Market**, **Caravan Crew**, or smuggling ring. |
| `steward` | Steward | `2` | `Diplomacy, Knowledge (local), Knowledge (nobility), Sense Motive` | Estate manager overseeing a **Castle**, **Mansion**, **Noble Villa**, **Palace**, or **Entourage**. |
| `underboss` | Underboss | `2` | `Appraise, Bluff, Intimidate, Knowledge (local)` | Enforcer/sub-commander managing subordinates for a violent criminal organization (**Brute Squad**, **Fight Club**, **Thieves' Guild**). |

### 2.7. Mobile Building Templates (`PF_BUILDINGS_CATALOG`)

Ships and caravans are ordinary buildings with `vehicleKind` and a `vehicle` instance descriptor. They live in their home burg, keep rooms, managers, organization links and income, and start as `docked`.

| ID | Name | Kind | Rooms | Reference cost |
| :--- | :--- | :--- | :--- | :--- |
| `river_barge` | River Barge | `ship` | 1 common_room, 1 bunks, 2 cargo, 1 office, 1 kitchen | `37 G, 8 I, 38 L (1,740 gp)` |
| `sailing_ship` | Sailing Ship | `ship` | 1 common_room, 2 bunks, 3 cargo, 1 office, 1 kitchen, 1 armory | `61 G, 17 I, 59 L (2,910 gp)` |
| `warship` | Warship | `ship` | 1 common_room, 2 bunks, 2 cargo, 1 office, 1 kitchen, 2 armory, 1 infirmary | `68 G, 19 I, 63 L, 1 M (3,290 gp)` |
| `wagon` | Wagon | `caravan` | 1 bunks, 2 cargo, 1 office | `26 G, 8 I, 26 L (1,280 gp)` |
| `caravan` | Caravan | `caravan` | 1 animal_pen, 1 bunks, 3 cargo, 1 office | `40 G, 11 I, 39 L (1,910 gp)` |
| `coach` | Coach | `caravan` | 1 bedroom, 1 common_room, 1 cargo, 1 office, 1 stall | `32 G, 3 I, 31 L (1,350 gp)` |

---

## 3. Data Model & Serialization (`src/types/pathfinder-downtime.ts` & `Burg`)

All state is stored directly on each `Burg` in `pack.burgs`, making it automatically JSON-serializable in `.map` saves (record 17) with zero changes to the `.map` binary/record layout.

```ts
// src/types/pathfinder-downtime.ts

export type DowntimeCapitalType = "gp" | "goods" | "influence" | "labor" | "magic";

export interface DowntimeCapitalPool {
  gp: number;
  goods: number;
  influence: number;
  labor: number;
  magic: number;
}

export interface BurgRoomInstance {
  id: string;                         // Unique instance id within building (e.g. "r1")
  roomId: string;                     // Key in PF_ROOMS_CATALOG (e.g. "bar", "common_room")
  customName?: string;                // Optional user label (e.g. "Backroom Gambling Den")
  targetCapital: DowntimeCapitalType; // Selected capital output for this room (default "gp")
  furnished?: boolean;                // Has Furnishings augmentation (+5 earnings)
  fortified?: boolean;                // Has Fortification augmentation
  broken?: boolean;                   // Broken condition: halves earnings until repaired at half cost
}

export interface BurgBuilding {
  id: string;                         // Unique id within burg (e.g. "b1")
  name: string;                       // Display name (e.g. "The Rusty Anchor Tavern")
  templateId?: string;                // Optional key in PF_BUILDINGS_CATALOG (e.g. "tavern", "guildhall")
  rooms: BurgRoomInstance[];          // Constituent rooms
  private?: boolean;                  // Strictly private structure (generates 0 earnings)
  broken?: boolean;                   // Whole-building broken condition
  note?: string;
}

export interface BurgTeamInstance {
  id: string;                         // Unique instance id within organization (e.g. "t1")
  teamId: string;                     // Key in PF_TEAMS_CATALOG (e.g. "cutpurses", "soldiers")
  customName?: string;                // Optional squad/unit name
  targetCapital: DowntimeCapitalType; // Selected capital output (default "gp")
}

export interface BurgOrganization {
  id: string;                         // Unique id within burg (e.g. "org1")
  name: string;                       // Display name (e.g. "Dockside Cutpurses")
  templateId?: string;                // Optional key in PF_ORGANIZATIONS_CATALOG (e.g. "thieves_guild")
  teams: BurgTeamInstance[];          // Constituent teams
  buildingIds: string[];              // Linked BurgBuilding ids in this burg (enables 100% Team + Room synergy)
  private?: boolean;                  // Strictly private organization (generates 0 earnings)
  syncToEconomy?: boolean;            // Write Take-10 daily gp earnings into burg adjustments
  note?: string;
}

export interface BurgDowntimeState {
  organizations: BurgOrganization[];
  buildings: BurgBuilding[];
  capital?: DowntimeCapitalPool;      // Optional saved settlement capital pool
}
```

Addition to `Burg` in `src/model/political/burgs-generator.ts`:

```ts
downtime?: BurgDowntimeState;
```

- When a burg has no organizations, no buildings, and no saved capital pool, `delete burg.downtime` keeps `.map` files clean.
- Locked burgs automatically preserve `burg.downtime` during `Burgs.regenerate()`.
- Removing a burg via `Burgs.remove(burgId)` drops it naturally; `syncBurgDowntimeAdjustments` also cleans up any downtime adjustment lines if all organizations disable sync or are removed.

---

## 4. Model & Synergy Calculation API (`src/model/political/burg-downtime.ts`)

Following FMG 2.0 conventions, `BurgDowntime` is a pure model singleton in `src/model/political/burg-downtime.ts` that owns all state mutations, validation, cost rollups, upgrade deltas, and Pathfinder synergy math without touching the DOM.

### 4.1. CRUD & Customization Operations

1. **Organizations**:
   - `addOrganization(burgId, { name, templateId?, buildingIds?, createBuildingTemplateId?, createBuildingName?, syncToEconomy?, private? })`:
     - Creates a `BurgOrganization` with a unique id.
     - If `templateId` is provided from `PF_ORGANIZATIONS_CATALOG`, expands its `teams` recipe into `BurgTeamInstance[]`.
     - If `createBuildingTemplateId` is provided, simultaneously constructs the HQ `BurgBuilding` via `addBuilding` and links its `id` in `org.buildingIds`.
   - `updateOrganization(burgId, orgId, patch)`: Rename, toggle `private`, toggle `syncToEconomy`, link/unlink `buildingIds`, edit `note`.
   - `removeOrganization(burgId, orgId, { sell?: boolean } = {})`: Removes the organization. If `sell: true` and capital tracking is active, credits `50%` of its total Create cost (`goods`, `influence`, `labor`, `magic`, or `gp`) to `burg.downtime.capital`.
2. **Teams**:
   - `addTeam(burgId, orgId, teamId, count = 1)`: Appends `count` instances of `teamId`, defaulting `targetCapital` to `"gp"` (or the first allowed capital type if `"gp"` is unavailable, e.g., `"influence"` for `lackeys`).
   - `upgradeTeam(burgId, orgId, teamInstanceId, targetTeamId, { allowRepurpose = false } = {})`:
     - Validates `targetTeamId` is in `currentDef.upgradesTo` (unless `allowRepurpose` is true).
     - Computes upgrade capital delta: `max(0, newCost[k] - oldCost[k])` for each capital type (no refunds on decreasing types), and time delta `max(0, newTime - oldTime)`.
     - Updates `instance.teamId` and repairs `instance.targetCapital` if the old selection is invalid for the upgraded team.
   - `setTeamCapital(burgId, orgId, teamInstanceId, capitalType)`: Validates `capitalType` is in `teamDef.earningsTypes`.
   - `removeTeam(burgId, orgId, teamInstanceId, { sell?: boolean } = {})`: Removes team (half Create cost if sold).
3. **Buildings & Rooms**:
   - `addBuilding(burgId, { name, templateId?, linkOrgId?, private? })`:
     - Creates a `BurgBuilding` and, if `templateId` is provided from `PF_BUILDINGS_CATALOG`, pre-populates `rooms` from the building's room recipe (including `furnished` / `fortified` flags).
     - If `linkOrgId` is provided, appends the new building's `id` to `org.buildingIds`.
   - `updateBuilding(burgId, buildingId, patch)`: Rename, toggle `private`, toggle `broken`, edit `note`.
   - `removeBuilding(burgId, buildingId, { sell?: boolean } = {})`: Removes the building and removes `buildingId` from any `org.buildingIds` referencing it.
   - `addRoom(burgId, buildingId, roomId, count = 1)`.
   - `upgradeRoom(burgId, buildingId, roomInstanceId, targetRoomId, { allowRepurpose = false } = {})`: Validates `upgradesTo` path (or repurpose) and returns capital/time delta.
   - `setRoomCapital(burgId, buildingId, roomInstanceId, capitalType)`: Validates against `roomDef.earningsTypes` (`"any"` allows all 5 capital types).
   - `toggleRoomAugmentation(burgId, buildingId, roomInstanceId, kind: "furnished" | "fortified" | "broken")`.
   - `removeRoom(burgId, buildingId, roomInstanceId, { sell?: boolean } = {})`.

### 4.2. Building + Team Synergy & Earnings Math

`BurgDowntime.calculateOrganizationBreakdown(burg, orgId)` and `BurgDowntime.calculateBurgBreakdown(burg)`:

1. **Building Linkage Check**:
   - `linkedBuildings = org.buildingIds.map(id => buildingsById.get(id)).filter(Boolean)`
   - `hasBuilding = linkedBuildings.length > 0`
2. **Team Effective Earnings**:
   - If `org.private` is `true`: `effectiveBonus = 0`.
   - Else if `hasBuilding` is `true`: `effectiveBonus = teamDef.earningsBonus` (**100% bonus**).
   - Else (`hasBuilding` is `false`): `effectiveBonus = Math.floor(teamDef.earningsBonus / 2)` (**halved, rounded down**).
3. **Room Effective Earnings**:
   - If `building.private` is `true` or `roomDef.earningsBonus === 0`: `effectiveBonus = 0`.
   - Base bonus = `roomDef.earningsBonus + (room.furnished ? 5 : 0)`.
   - Context-dependent rooms (`Bell Tower` `+1`, `Courtyard` `+5`): contribute only when the building has at least one other non-context room generating earnings; add to the building's primary generated capital type (or `room.targetCapital` if valid among the building's active outputs).
   - Broken condition: if `building.broken` or `room.broken`, `effectiveBonus = Math.floor(baseBonus / 2)`.
4. **Stacking & Totals by Capital Type**:
   - Group modifiers by `DowntimeCapitalType` (`gp`, `goods`, `influence`, `labor`, `magic`).
   - Sum modifiers from all teams in the organization + all rooms in its linked buildings (rooms in unlinked standalone buildings are counted once in the burg-wide breakdown, never double-counted if multiple organizations reference a shared building).
   - **Take 10 Daily `gp`**: When `modifiers.gp > 0` (or at least one active gp-generating unit exists), `take10GpPerDay = (10 + modifiers.gp) / 10`.
   - **Take 10 Capital Points**: For `goods`, `influence`, `labor`, `magic`, if `10 + modifier >= 20`, points earned = `Math.floor((10 + modifier) / 10)` at Earned Cost (`10`, `15`, `10`, `50` gp per point).
   - **1d20 Check Resolution (`rollCapitalChecks`)**: Pure seeded/random helper returning roll breakdown, total check, points/gp earned, and Earned Cost owed.

#### Worked Examples (Verified Against Reference Rules)
- **Example 1 — Thieves' Guild**:
  - Teams: `2× Cutpurses` (`+3` each), `1× Robbers` (`+4`), `1× Scofflaws` (`+2`), `1× Soldiers` (`+5`).
  - *Without a building*: `floor(3/2)*2 + floor(4/2) + floor(2/2) + floor(5/2)` = `1 + 1 + 2 + 1 + 2 = +7` (`1.7 gp/day` Take 10).
  - *With a Guildhall* (`1× Common Room +7` + `3× Workstations +8` each = `+31`, or counting teams alone): Teams yield full `+17` (`2.7 gp/day` Take 10) plus the linked building's room bonuses (`+31` from Common Room & Workstations, or `1× Secret Room`, `2× Storages +2`, `1× Sitting Room` for `Influence`—all stacking cleanly!).
- **Example 2 — Tavern + Scofflaws**:
  - Tavern (`Bar +10`, `Common Room +7`, `2× Storages +2` = `+17` from Bar+Common Room, or `+21` with Storage) + `1× Scofflaws` (`+2`) linked to the Tavern: modifiers stack directly (`+19` on Bar + Common Room + Scofflaws = `2.9 gp/day` Take 10).

### 4.3. Optional FMG Burg Economy Sync

`BurgDowntime.syncEconomyAdjustments(burgId)`:
- Manages `"Downtime: <Org Name>"` lines on `burg.simAdjustments`, replacing only that prefix and leaving the user's `burg.adjustments` and other sim lines untouched.
- Writes `+take10GpPerDay` gp/day for every organization where `syncToEconomy === true` and `!org.private`, rounded to cents.
- Removes stale `"Downtime: ..."` lines when `syncToEconomy` is turned off or an organization is removed.
- Runs after every downtime mutation and marks `pack.history.living.economyDirty` when a line changes.

---

## 5. UI & User Experience Design

### 5.1. Burg Editor Integration (`src/controllers/political/burgs/burg-editor.ts`)
- Add an **Organizations** row in `burgBody` (near the Living World / Wealth lines) and/or a dedicated toolbar button in `burgBottom`:
  - Displays a live summary: e.g., `2 orgs (11 teams), 2 buildings · +4.8 gp/day` (or `None` when empty).
  - Includes a `Manage` button that opens `Controllers.BurgOrganizationsEditor.open(burgId)`.
  - Refreshes automatically when `BurgOrganizationsEditor` closes or updates the burg.

### 5.2. Burg Organizations & Buildings Dialog (`src/controllers/political/burgs/burg-organizations-editor.ts`)
- Registered lazily in `src/controllers/index.ts` as `BurgOrganizationsEditor` and opened via `Controllers.BurgOrganizationsEditor.open(burgId)`.
- Follows FMG dialog standards (`Dialog.open`, `Dialog.destroy`, cleanup on `onClose`, CSS scoped under `#burgOrganizationsDialog`, delegated listeners).
- **Top Summary Strip**:
  - Three columns: burg name; organization count, team count and people pill; building count and room count, with the capital pool appended when present. Income belongs to each organization, not the top summary.
  - The tab panel scrolls vertically when the content is taller than the viewport.
- **Tab 1: Organizations & Teams**:
  - **Quick-Create Bar**:
    - One line: name input (auto-fills from selected template if left blank), template selector (`"Custom Organization"` + all **14 Standard Organizations** showing gp cost & team summary), and `+ Create Organization`.
    - Headquarters buildings are linked from the organization card after creation.
  - **Organization Cards** (collapsible accordions, top bar split 25% / 50% / 25%):
    - Top bar: name and **Parent** select inline in the left quarter, listing `{organization} - {burg}` with `None` as the base; template type and headcount pill in the center; `Remove` / `Sell (50%)` on the right.
    - Below the top bar: a **Notes** textarea.
    - Next line, split left | center | right: `Private` pill toggle; HQ dropdown with an amber **Output halved** pill when unlinked; **Cost** (`G/I/L/M` + `gp`).
    - Collapsible body: the teams table and an **Income** subsection.
    - **Constituent Teams Table**: Lists each team (`team.customName || def.name`), People & Min Level, Capital Output `<select>` (valid `earningsTypes` plus **Private**), Effective Earnings (`+4` or `+2 (halved)`), `Upgrade` dropdown (valid `upgradesTo` targets with capital cost diff tooltip), and remove button.
    - **Add Team Footer**: Dropdown of all **22 Standard Teams** + quantity input + `+ Add Team`.
    - **Managers Table**: all managers are assigned here, with organization and linked-building target rows plus manager, custom name, wage, active and status.
    - **Treasury Row**: Number inputs for gp, Goods, Influence, Labor and Magic, saved per organization.
    - **Income Subsection**: A table with a **Teams** row and one row per linked building, showing **Source**, **Earnings** by capital type, and **Take 10 (day)** for gp and non-gp capital points.
- **Tab 2: Buildings & Rooms**:
  - **Quick-Construct Bar**:
    - Name input, Template selector (`"Custom Building"` + all **59 Standard Buildings** and **6 Vehicle Templates**, grouped under Structures / Ships / Caravans, with gp cost & room count), optional `"Link to Organization"` dropdown, and `+ Construct Building`.
  - **Building Cards** (collapsible accordions, top bar split 25% / 50% / 25%):
    - Top bar: name in the left quarter; template label and linked organization badges in the center; `Remove` / `Sell (50%)` on the right.
    - Next line, justified: `Private` and `Broken` pill toggles; Rooms and area; **Cost**.
    - Collapsible body: the rooms table.
    - **Constituent Rooms Table**: Lists rooms with their **Capacity** when stated, Capital Output `<select>` (valid types plus **Private**), `Furnished (+5)` / `Fortified` / `Broken` pill toggles, Effective Earnings, `Upgrade` dropdown (`upgradesTo`), and remove button.
    - **Add Room Footer**: Dropdown of all **PF1e Rooms** + quantity input + `+ Add Room`.
- Income is handled inside each organization card, so there is no separate Capital & Income tab.

---

## 6. Architecture & File Layout

| Layer | File Path | Responsibility |
| :--- | :--- | :--- |
| **Types** | `src/types/pathfinder-downtime.ts` | Interfaces for `DowntimeCapitalType`, `BurgOrganization`, `BurgTeamInstance`, `BurgBuilding`, `BurgRoomInstance`, `BurgDowntimeState`, and breakdown/roll result types. |
| **Data** | `src/data/pathfinder-downtime.ts` | Pure static catalogs (`PF_CAPITAL_COSTS`, `PF_TEAMS_CATALOG` [22], `PF_ORGANIZATIONS_CATALOG` [14], `PF_ROOMS_CATALOG`, `PF_BUILDINGS_CATALOG` [65: 59 structures + 6 vehicles], `PF_MANAGERS_CATALOG` [11]). |
| **Model** | `src/model/political/burgs-generator.ts` | Add `downtime?: BurgDowntimeState` to `Burg`. |
| **Model** | `src/model/political/burg-downtime.ts` | `BurgDowntime` singleton: CRUD, template instantiation, upgrade diff math, Building+Team synergy calculation, Take-10 / 1d20 check resolution, and Burg Economy adjustment sync. |
| **Controllers** | `src/controllers/index.ts` | Register lazy `BurgOrganizationsEditor` controller. |
| **Controllers** | `src/controllers/political/burgs/burg-organizations-editor.ts` | Tabbed dialog UI for managing a burg's organizations, teams, buildings, rooms, upgrades, and income rolls. |
| **Controllers** | `src/controllers/political/burgs/burg-editor.ts` | Summary badge and `Manage` trigger opening `BurgOrganizationsEditor` for the selected burg. |
| **App Surface** | `src/app/fmg.ts` | Expose `BurgDowntime` on `window.FMG` for console/assistant access. |
| **Docs** | `docs/architecture/data-model.md`, `docs/wiki/` | Document `burg.downtime` data shape and user guide; regenerate assistant context. |

---

## 7. Phased Implementation Roadmap

| Phase | Scope & Deliverables | Exit / Verification Criteria |
| :--- | :--- | :--- |
| **Phase 1: Complete PF1e Catalogs & Types** ✅ | Create `src/types/pathfinder-downtime.ts`, `src/data/pathfinder-downtime.ts`, and `src/data/pathfinder-downtime.test.ts`. Encode all 22 Teams, 14 Organizations, all Rooms + Augmentations (`Alchemy Lab`–`Workstation`), and all 59 Standard Buildings. | Unit tests confirm all 59 buildings' rooms sum to their exact Create Costs, all `upgradesFrom`/`upgradesTo` links are valid, and `npm run lint` + `tsc` pass. |
| **Phase 2: Burg Downtime Model & Synergy Engine** ✅ | Add `downtime?: BurgDowntimeState` to `Burg`. Implement `src/model/political/burg-downtime.ts` (`BurgDowntime`) and `src/model/political/burg-downtime.test.ts`. | Unit tests verify Worked Examples 1 & 2 (Thieves' Guild w/ vs. w/o Guildhall, Tavern + Scofflaws stacking), broken halving, private zeroing, and upgrade capital deltas. |
| **Phase 3: Burg Economy Sync & Serialization** ✅ | Wire `syncEconomyAdjustments` into `burg.simAdjustments` / `BurgEconomyOverview` and verify `.map` save/load round-trip + locked-burg preservation on regeneration. | Save/load & regeneration unit tests verify zero lost fields and clean adjustment syncing. |
| **Phase 4: Burg Organizations & Buildings UI** ✅ | Register `BurgOrganizationsEditor` in `src/controllers/index.ts`, integrate summary + trigger into `burg-editor.ts`, build `burg-organizations-editor.ts`, expose `BurgDowntime` in `src/app/fmg.ts`, and add `burg-organizations-editor.test.ts`. | jsdom tests verify creating orgs/buildings from templates, linking HQ removes half-earnings penalty, upgrading rooms/teams, and memory cleanup on dialog close; `npm run build`, `npm run lint`, and full Vitest suite green. |
| **Phase 5: Docs & Context** ✅ | Update `docs/architecture/data-model.md` (`Burg.downtime`), add wiki documentation, and run `npm run generate:assistant-context`. | Docs match implementation; `npm run lint` and build green. |
| **Phase 6: Managers & Upkeep** ✅ | Add `PF_MANAGERS_CATALOG` (all 11 managers), `BurgManagerAssignment` on `BurgOrganization` and `BurgBuilding`, net gp/day deduction & attrition-protection breakdown in `BurgDowntime`, and Manager selector/status UI in `burg-organizations-editor.ts`. | Unit tests verify manager wages deduct from net gp/day & `syncToEconomy`, attrition-protection flags, and UI hiring/firing; `npm run lint`, `tsc`, and Vitest green. |

### 7.1. Phase 6 Implementation Plan — Managers & Upkeep

1. **Types (`src/types/pathfinder-downtime.ts`)**:
   - Add `PfManagerDef`: `{ id: string; name: string; wageGp: number; skills: readonly string[]; recommendedBuildingIds: readonly string[]; recommendedOrgIds: readonly string[]; description: string }`.
   - Add `BurgManagerAssignment`: `{ id: string; managerId: string; customName?: string; wageGp?: number; active: boolean }` as an optional `managers?: BurgManagerAssignment[]` field on both `BurgOrganization` and `BurgBuilding`, allowing multiple managers, custom NPC names and wage overrides.
2. **Catalog (`src/data/pathfinder-downtime.ts` & `pathfinder-downtime.test.ts`)**:
   - Add `PF_MANAGERS_CATALOG` containing all 11 standard managers (`abbot` through `underboss`).
   - Add catalog tests verifying positive wages, non-empty skills, and valid `recommendedBuildingIds` / `recommendedOrgIds` references.
3. **Model & Upkeep Math (`src/model/political/burg-downtime.ts` & `burg-downtime.test.ts`)**:
   - Add `BurgDowntime.setManager(burgId, target: { kind: "org" | "building"; id: string }, managerId: string | null, customName?: string)` and `setManagerWage` / `toggleManagerActive`.
   - Update breakdown calculations:
     - Active managers contribute `dailyManagerWageGp` (summed for the organization and any active manager on its linked buildings, without double-counting shared buildings).
     - Compute `netTake10GpPerDay = grossTake10GpPerDay - dailyManagerWageGp` alongside `attritionStatus` (`"protected"` with 14-day capital decay when active, `"unmanaged"` with 30-day Leadership check & 7-day capital decay otherwise).
   - Update `syncEconomyAdjustments(burgId)` so organizations with `syncToEconomy: true` write their **net** daily gp (`netTake10GpPerDay`, which may be negative if a manager's wage exceeds earnings).
4. **UI (`src/controllers/political/burgs/burg-organizations-editor.ts` & `burg-organizations-editor.test.ts`)**:
   - Add a **Managers** table below the teams table in each Organization card: one row per manager assignment for the organization or a linked building, with manager select, custom name, wage override, active pill, `🛡️ Protected (14d)` status and remove button. An Add Manager footer picks the target and manager.
   - Managers are assigned only from the organization tab; building cards have no manager controls.
   - Show a `Manager wages` row and `Net Take 10` total in the Organization's **Income** subsection when a manager is assigned.
5. **Docs & Context**:
   - Document `manager` on `BurgOrganization` / `BurgBuilding` in `docs/architecture/data-model.md` and wiki, and regenerate assistant context (`npm run generate:assistant-context`).
