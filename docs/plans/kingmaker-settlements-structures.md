# Reference — Pathfinder 2e Kingmaker Settlements & Structures (Codified)

**Source:** *Kingmaker Adventure Path* Appendix 2, pg. 540–552 — [Archives of Nethys `Rules.aspx?ID=1819`](https://2e.aonprd.com/Rules.aspx?ID=1819) and [`KMStructures.aspx` IDs 1–77](https://2e.aonprd.com/KMStructures.aspx) (retrieved 2026-12-01).
**Parent:** `kingmaker-kingdom-rules.md`. Activities used here (`Build Structure`, `Demolish`, `Establish Settlement`) are in `kingmaker-kingdom-activities.md`.

---

## 1. Settlement Fundamentals

### 1.1 Settlement Level
A PC-built settlement's level = number of Urban Grid blocks that are completely filled (GM may adjust). Drives Earn Income tiers and available items (not the kingdom level).

### 1.2 Urban Grid (ID 1820)
- **3×3 blocks (districts)**, each block = **2×2 lots (neighborhoods)** → 36 lots max per grid.
- Buildable blocks are limited by settlement type (village = 1 block, town = 2–4, city = 9, metropolis = 10+ across multiple grids).
- The square shape is an abstraction; blocks may be rearranged.

### 1.3 Borders (ID 1821)
Recorded on the grid's four sides; chosen at founding, **cannot be changed later**.
- **Land Border:** default. Cumulative **−1 item penalty on Trade checks** per settlement with no Land Borders, unless it has ≥1 Water Border with a Bridge.
- **Water Border:** only if the hex has lake/river/swamp terrain. Aids Warfare defense; some structures require an adjacent Water Border; crossing without a Bridge is slow.
- **Island** (only Water Borders): influence **0** until a Bridge is built.
- **Walled Border:** build Walls on a border; boosts defense in events/Warfare.

### 1.4 Navigating the Grid (ID 1822)
Move between adjacent lots or across a border (incl. exiting): **15 min**; **5 min** with Paved Streets; crossing a Water Border without a Bridge: **1 hour**.

### 1.5 Settlement Types (ID 1823)

| Type (min kingdom lvl) | Blocks | Population | Level | Consumption | Max Item Bonus | Influence |
| --- | --- | --- | --- | --- | --- | --- |
| Village (1) | 1 | ≤ 400 | 1 | 1 | +1 | 0 hexes |
| Town (3) | 4 | 401–2,000 | 2–4 | 2 | +1 | 1 hex |
| City (9) | 9 | 2,001–25,000 | 5–9 | 4 | +2 | 2 hexes |
| Metropolis (15) | 10+ | 25,001+ | 10+ | 6 | +3 | 3 hexes |

**Growth rules** (settlement must not be Overcrowded):
- **Village → Town:** kingdom lvl 3, all 4 lots filled; next Build Structure may pick a lot in an adjacent block (blocks must be contiguous; L/T/S shapes allowed). First town: **60 XP**.
- **Town → City:** kingdom lvl 9, ≥2 lots filled in each of 4 blocks; next build may go anywhere on the grid. First city: **80 XP**.
- **City → Metropolis:** kingdom lvl 15, ≥2 lots built in every block; add a second Urban Grid (more grids allowed under the same rule). First metropolis: **120 XP**.

**Population guideline per completed lot:** village ≤100 · town ~125 · city ~700 · metropolis ≥1,000.

**Consumption (ID 1828):** base Food required per turn; structures modify it.

**Max Item Bonus (ID 1829):** identical structures' item bonuses stack up to this cap; overlapping influences from identical structures in two settlements → use only the higher single-settlement bonus.

**Influence (ID 1830):** radius in hexes (village = its own hex only). Structures' item bonuses apply to influenced claimed hexes; **capital structures apply kingdom-wide**. Unclaimed hexes are never influenced; a hex may be influenced by several settlements. Island settlements: 0 until bridged.

### 1.6 Founding a Village (ID 1831)
1. **Select hex:** claimed, no existing settlement; choose Water Borders if terrain allows.
2. **Establish:** hex must have been Cleared in a previous turn (Clear Hex is Region, Establish Settlement is Leadership, so founding lags one turn). Ruins → incorporate at half cost; Structures → free.
3. **Name** the village.
4. **Build:** fill one block's 4 lots before expanding; one Civic activity per turn.

The capital is founded in Kingdom Creation Step 8 (skip steps 1–2; **+40 XP**; place pre-existing structures; no builds before the first turn).

---

## 2. Structures — Rules (IDs 1836–1837)

- Built via **Build Structure** during Civic Activities.
- **Residential / Overcrowding:** a settlement needs Residential lots ≥ number of blocks with any structure (anywhere in the settlement). Otherwise it is **Overcrowded** → **+1 Unrest** per Upkeep phase.
- **Rubble:** failed Demolish or events turn a structure's lots into Rubble lots. Rubble has no stat penalty but blocks building until Demolished. A multi-lot structure reduced to rubble becomes one Rubble lot per occupied lot.

### Stat Block Fields
**Level** (min kingdom level) · **Traits** · **Lots** (contiguous; "—" for Infrastructure) · **Cost** (RP + Commodities, paid before the check) · **Construction** (skill, rank requirement, DC) · **Upgrade From/To** (subtract the old structure's RP/Commodity cost; new effects replace old; cannot upgrade into a larger lot footprint without space; lower tier need not be built first) · **Item Bonus** (applies within the settlement's influence, or kingdom-wide if capital; stacks with identical structures up to the Max Item Bonus) · **Ruin** (one-time increase when built; not reversed by demolition) · **Effects** (PC-facing bonuses here do **not** stack with other item bonuses; settlement-only unless stated).

### Traits
`Building` indoor sites · `Yard` outdoor sites · `Infrastructure` benefits the whole grid, occupies no lot (per grid in a metropolis) · `Edifice` once per settlement (extras cosmetic) · `Residential` counts toward housing · `Famous`/`Infamous` grant +1 Fame/Infamy when built if matching the kingdom's choice (opposing → −1); both traits → apply the matching one.

---

## 3. Structure Catalog (76 entries)

Abbreviations — Cost: `RP, L lumber, X luxuries, O ore, S stone`. Construction: skill (rank) DC; no rank = untrained OK. Item Bonus lists the activity/check it applies to.

### 3.1 A–C

| ID | Structure | Lvl | Traits | Lots | Cost | Construction | Upg. From → To | Item Bonus | Ruin | Effects |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Academy | 10 | Building, Edifice | 2 | 52 RP, 12 L, 6 X, 12 S | Scholarship (expert) DC 27 | Library → Military Academy, University | +2 Creative Solution | — | +2 item to Recall Knowledge (Investigate), Researching, Decipher Writing |
| 2 | Alchemy Laboratory | 3 | Building | 1 | 18 RP, 2 O, 5 S | Industry (trained) DC 16 | — | +1 Demolish | — | Settlement level +1 for alchemical items (stacks ×3); +1 item to Identify Alchemy |
| 3 | Arcanist's Tower | 5 | Building | 1 | 30 RP, 6 O | Magic (trained) DC 20 | — | +1 Quell Unrest (Magic) | — | Level +1 for arcane items (×3); +1 item to Borrow Arcane Spell / Learn a Spell |
| 4 | Arena | 9 | Edifice, Yard | 4 | 40 RP, 6 L, 12 S | Warfare (expert) DC 26 | → Gladiatorial Arena | +2 Celebrate Holiday; +2 Quell Unrest (Warfare) | — | Retrain combat feats in 5 days |
| 5 | Bank | 5 | Building | 1 | 28 RP, 4 O, 6 S | Trade (trained) DC 20 | — | +1 Tap Treasury | — | Capital Investment only within influence of a settlement with a Bank |
| 6 | Barracks | 3 | Building, Residential | 1 | 6 RP, 2 L, 1 S | Defense DC 16 | → Garrison | +1 Garrison/Recover/Recruit Army | — | First barracks in any settlement: Unrest −1 |
| 7 | Brewery | 1 | Building | 1 | 6 RP, 2 L | Agriculture DC 15 | — | +1 Establish Trade Agreement | — | On build: Unrest −1 if <4 breweries in settlement |
| 8 | Bridge | 2 | Infrastructure | — | 6 RP, 1 L **or** 1 S | Engineering DC 16 | — | — | — | Water Borders only. Restores island influence, negates island Trade penalty, eases crossing. Check "Bridge" box on one Water Border |
| 9 | Castle | 9 | Building, Edifice, Famous, Infamous | 4 | 54 RP, 12 L, 12 S | Defense/Industry/Magic/Statecraft (expert) DC 26 | Town Hall → Palace | +2 New Leadership, Pledge of Fealty, Send Diplomatic Envoy; +2 Garrison/Recover/Recruit Army | — | First castle each turn: Unrest −1d4. In capital: 3 Leadership activities/PC |
| 10 | Cathedral | 15 | Building, Edifice, Famous, Infamous | 4 | 58 RP, 20 L, 20 S | Folklore (master) DC 34 | Temple → — | +3 Celebrate Holiday, Provide Care, Repair Reputation (Corruption) | — | First each turn: Unrest −4. +3 item to faith Recall Knowledge/Researching. Level +3 for divine items (not with Shrine/Temple) |
| 11 | Cemetery | 1 | Yard | 1 | 4 RP, 1 S | Folklore DC 15 | — | — | — | Reduces Unrest from dangerous settlement events there by 1 per cemetery (max 4) |
| 12 | Construction Yard | 10 | Yard | 4 | 40 RP, 10 L, 10 S | Engineering DC 27 | — | +1 Build Structure; +1 Repair Reputation (Decay) | — | — |
| 13 | Dump | 2 | Yard | 1 | 4 RP | Industry DC 16 | — | +1 Demolish | — | Some events worsen without a dump. Cannot share a block with Residential |
| 14 | Embassy | 8 | Building | 2 | 26 RP, 10 L, 6 X, 4 S | Politics DC 24 | — | +1 Send Diplomatic Envoy, Request Foreign Aid | — | — |
| 15 | Festival Hall | 3 | Building | 1 | 7 RP, 3 L | Arts DC 18 | → Theater | +1 Celebrate Holiday | — | — |

### 3.2 G–M

| ID | Structure | Lvl | Traits | Lots | Cost | Construction | Upg. From → To | Item Bonus | Ruin | Effects |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 16 | Foundry | 3 | Building | 2 | 16 RP, 5 L, 2 O, 3 S | Industry (trained) DC 18 | — | +1 Establish Work Site (mine) | — | +1 max Ore capacity each. Cannot share a block with Residential |
| 17 | Garrison | 5 | Building, Residential | 2 | 28 RP, 6 L, 3 S | Warfare (trained) DC 20 | Barracks → — | +1 Outfit Army, Train Army | — | On build: Unrest −1 |
| 18 | General Store | 1 | Building | 1 | 8 RP, 1 L | Trade DC 15 | → Luxury Store, Marketplace | — | — | Without General Store or Marketplace: settlement level −2 for purchases |
| 19 | Granary | 1 | Building | 1 | 12 RP, 2 L | Agriculture DC 15 | — | — | — | +1 max Food capacity each |
| 20 | Guildhall | 5 | Building | 2 | 34 RP, 8 L | Trade (expert) DC 20 | Trade Shop → — | +1 Economy checks of its trade focus | — | Pick a trade; +1 item to related Earn Income / Repair |
| 21 | Herbalist | 1 | Building | 1 | 10 RP, 1 L | Wilderness DC 15 | → Hospital | +1 Provide Care | — | — |
| 22 | Hospital | 9 | Building | 2 | 30 RP, 10 L, 6 S | Defense (expert) DC 26 | Herbalist → — | +1 Provide Care, Quell Unrest | — | +2 item to Treat Disease / Treat Wounds |
| 23 | Houses | 1 | Building, Residential | 1 | 3 RP, 1 L | Industry DC 15 | Tenement → Mansion, Orphanage | — | — | First houses each turn: Unrest −1 |
| 24 | Illicit Market | 6 | Building, Infamous | 1 | 50 RP, 5 L | Intrigue (trained) DC 22 | — | +1 Clandestine Business | +1 Crime | Level +1 for items (×3) |
| 25 | Inn | 1 | Building, Residential | 1 | 10 RP, 2 L | Trade DC 15 | — | +1 Hire Adventurers | — | — |
| 26 | Jail | 2 | Building | 1 | 14 RP, 4 L, 2 O, 4 S | Defense DC 16 | — | +1 Quell Unrest (Intrigue) | — | First jail each turn: Crime −1 |
| 27 | Keep | 3 | Building, Edifice | 2 | 32 RP, 8 L, 8 S | Defense (trained) DC 18 | — | +1 Deploy/Garrison/Train Army | — | First keep each turn: Unrest −1 |
| 28 | Library | 2 | Building | 1 | 6 RP, 4 L, 2 S | Scholarship (trained) DC 16 | → Academy | +1 Rest and Relax (Scholarship) | — | +1 item to Recall Knowledge (Investigate), Researching, Decipher Writing |
| 29 | Lumberyard | 3 | Yard | 2 | 16 RP, 5 L, 1 O | Industry (trained) DC 18 | — | +1 Establish Work Site (lumber camp) | — | +1 max Lumber capacity each. Must be adjacent to a Water Border |
| 30 | Luxury Store | 6 | Building | 1 | 28 RP, 10 L, 6 X | Trade (expert) DC 22 | General Store → Magic Shop | +1 Establish Trade Agreement | — | Block must contain a Mansion or Noble Villa. Level +1 for luxury magic items (×3) |
| 31 | Magic Shop | 8 | Building | 1 | 44 RP, 8 L, 6 X, 6 S | Magic (expert) DC 24 | Luxury Store → Occult Shop | +1 Supernatural Solution | — | Level +1 for magic items (×3, overlaps with specific stores) |
| 32 | Magical Streetlamps | 5 | Infrastructure | — | 20 RP | Magic (expert) DC 20 | — | — | — | Illuminates whole grid (checkbox). First each turn: Crime −1 |
| 33 | Mansion | 5 | Building, Residential | 1 | 10 RP, 6 L, 6 X, 3 S | Industry (trained) DC 20 | Houses → Noble Villa | +1 Improve Lifestyle | — | — |
| 34 | Marketplace | 4 | Building, Residential | 2 | 48 RP, 4 L | Trade (trained) DC 19 | General Store → — | +1 Establish Trade Agreement | — | Without General Store or Marketplace: level −2 for purchases |
| 35 | Menagerie | 12 | Building, Edifice | 4 | 26 RP, 14 L, 10 O, 10 S | Wilderness (expert) DC 30 | Park → — | +2 Rest and Relax (Wilderness) | — | Add captured creature of lvl ≤ kingdom lvl −4 with Int mod −4/−5 → +1 Fame/Infamy or Ruin −1. Each sapient (Int ≥ −3) on display: +1 Unrest at turn start |
| 36 | Military Academy | 12 | Building, Edifice | 2 | 36 RP, 12 L, 6 O, 10 S | Warfare (expert) DC 30 | Academy → — | +2 Pledge of Fealty (Warfare); +2 Train Army | — | — |
| 37 | Mill | 2 | Building | 1 | 6 RP, 2 L, 1 S | Industry (trained) DC 16 | — | +1 Harvest Crops | — | If adjacent to Water Border: settlement Consumption −1 (min 0) |
| 38 | Mint | 15 | Building, Edifice | 1 | 30 RP, 12 L, 20 O, 16 S | Trade (master) DC 34 | — | +3 Capital Investment, Collect Taxes, Repair Reputation (Crime) | — | — |
| 39 | Monument | 3 | Building, Edifice | 1 | 6 RP, 1 S | Arts (trained) DC 18 | — | — | — | First monument each turn: Unrest −1 and one Ruin −1 |

### 3.3 N–R

| ID | Structure | Lvl | Traits | Lots | Cost | Construction | Upg. From → To | Item Bonus | Ruin | Effects |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 40 | Museum | 5 | Building, Famous, Infamous | 2 | 30 RP, 6 L, 2 S | Exploration (trained) DC 20 | — | +1 Rest and Relax (Arts) | — | Donate a significant item (lvl ≥6): Unrest −1; remove it: Unrest +1 |
| 41 | Noble Villa | 9 | Building, Residential | 2 | 24 RP, 10 L, 6 X, 8 S | Politics (expert) DC 19 | Mansion → — | +1 Improve Lifestyle; +1 Quell Unrest (Politics) | — | First noble villa each turn: Unrest −2 |
| 42 | Occult Shop | 13 | Building | 1 | 38 RP, 12 L, 12 X, 6 S | Magic (master) DC 32 | Magic Shop → — | +2 Prognostication | — | Level +1 for magic items (×3). +2 item to Research/Recall Knowledge esoteric subjects |
| 43 | Opera House | 15 | Building, Edifice, Famous, Infamous | 2 | 40 RP, 20 L, 18 X, 16 S | Arts (master) DC 34 | Theater → — | +3 Celebrate Holiday, Create a Masterpiece | — | First each turn: Unrest −4. +3 item to Performance Earn Income |
| 44 | Orphanage | 2 | Building, Residential | 1 | 6 RP, 2 L | Industry DC 16 | Houses → — | — | — | First orphanage each turn: Unrest −1 |
| 45 | Palace | 15 | Building, Edifice, Famous, Infamous | 4 | 108 RP, 20 L, 12 X, 15 O, 20 S | Defense/Industry/Magic/Statecraft (master) DC 34 | Castle → — | +3 New Leadership, Pledge of Fealty, Send Diplomatic Envoy; +3 Garrison/Recover/Recruit Army | — | **Capital only.** First ever: Unrest −10. 3 Leadership activities/PC; Ruler +3 item on Leadership activities. Relocated capital: becomes a 4-lot Noble Villa |
| 46 | Park | 3 | Yard | 1 | 5 RP | Wilderness DC 18 | → Menagerie | +1 Rest and Relax (Wilderness) | — | First park each turn: Unrest −1 |
| 47 | Paved Streets | 4 | Infrastructure | — | 12 RP, 6 S | Industry (trained) DC 19 | — | — | — | 5-minute lot movement (checkbox) |
| 48 | Pier | 3 | Yard | 1 | 16 RP, 2 L | Boating DC 18 | → Waterfront | +1 Go Fishing | — | Must be adjacent to a Water Border |
| 49 | Rubble | 0 | Yard | 1 | — | — | — | — | — | Created by events/failed Demolish. Blocks building until Demolished |
| 50 | Sacred Grove | 5 | Yard | 1 | 36 RP | Wilderness (trained) DC 20 | — | +1 Quell Unrest (Folklore) | — | Level +1 for primal items (×3) |
| 51 | Secure Warehouse | 6 | Building | 2 | 24 RP, 6 L, 4 O, 6 S | Industry (expert) DC 22 | — | +1 Craft Luxuries | — | +1 max Luxuries capacity each |
| 52 | Sewer System | 7 | Infrastructure | — | 24 RP, 8 L, 8 S | Engineering (expert) DC 23 | — | +1 Clandestine Business | — | Settlement Consumption −1 (checkbox; all grids in a metropolis). Modifies events |
| 53 | Shrine | 1 | Building | 1 | 8 RP, 2 L, 1 S | Folklore (trained) DC 15 | → Temple | +1 Celebrate Holiday | — | Level +1 for divine items (×3; not with Temple/Cathedral) |
| 54 | Smithy | 3 | Building | 1 | 8 RP, 2 L, 1 O, 1 S | Industry (trained) DC 18 | — | +1 Trade Commodities; +1 Outfit Army | — | +1 item to metal Craft |
| 55 | Specialized Artisan | 4 | Building | 1 | 10 RP, 4 L, 1 X | Trade (expert) DC 19 | — | +1 Craft Luxuries | — | +1 item to Craft specialized goods |
| 56 | Stable | 3 | Yard | 1 | 10 RP, 2 L | Wilderness (trained) DC 18 | — | +1 Establish Trade Agreement | — | — |
| 57 | Stockyard | 3 | Yard | 4 | 20 RP, 4 L | Industry DC 18 | — | +1 Gather Livestock | — | Settlement Consumption −1 |
| 58 | Stonemason | 3 | Building | 2 | 16 RP, 2 L | Industry (trained) DC 18 | — | +1 Establish Work Site (quarry) | — | +1 max Stone capacity each |

### 3.4 T–W

| ID | Structure | Lvl | Traits | Lots | Cost | Construction | Upg. From → To | Item Bonus | Ruin | Effects |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 59 | Tannery | 3 | Building | 1 | 6 RP, 2 L | Industry (trained) DC 18 | — | +1 Trade Commodities | — | Cannot share a block with Residential (except Tenements) |
| 60 | Tavern, Dive | 1 | Building | 1 | 12 RP, 1 L | Trade (trained) DC 15 | → Tavern, Popular | — | — | First dive tavern each turn: Unrest −1 but Crime +1 |
| 61 | Tavern, Popular | 3 | Building | 1 | 24 RP, 6 L, 2 S | Trade (expert) DC 18 | Tavern, Dive → Tavern, Luxury | +1 Hire Adventurers; +1 Rest and Relax (Trade) | — | First each turn: Unrest −2. +1 item to Performance Earn Income and Gather Information |
| 62 | Tavern, Luxury | 9 | Building, Famous | 2 | 48 RP, 10 L, 8 X, 8 S | Trade (master) DC 26 | Tavern, Popular → Tavern, World-Class | +2 Hire Adventurers; +2 Rest and Relax (Trade) | — | First each turn: Unrest −(1d4+1). +2 item to Performance Earn Income and Gather Information |
| 63 | Tavern, World-Class | 15 | Building, Edifice, Famous | 2 | 64 RP, 18 L, 15 X, 15 S | Trade (master) DC 34 | Tavern, Luxury → — | +3 Hire Adventurers; +3 Rest and Relax (Trade); +3 Repair Reputation (Strife) | — | First each turn: Unrest −2d4. +3 item to Performance Earn Income and Gather Information |
| 64 | Temple | 7 | Building, Famous, Infamous | 2 | 32 RP, 6 L, 6 S | Folklore (trained) DC 23 | Shrine → Cathedral | +1 Celebrate Holiday, Provide Care | — | First temple each turn: Unrest −2. Level +1 for divine items (×3; not with Shrine/Cathedral) |
| 65 | Tenement | 0 | Building, Residential | 1 | 1 RP, 1 L | Industry DC 14 | → Houses | — | +1 to a Ruin of choice | First tenements each turn: Unrest −1 |
| 66 | Theater | 9 | Building | 2 | 24 RP, 8 L, 3 S | Arts (expert) DC 26 | Festival Hall → Opera House | +2 Celebrate Holiday | — | First theater each turn: Unrest −1. +2 item to Performance Earn Income |
| 67 | Thieves' Guild | 5 | Building, Infamous | 1 | 25 RP, 4 L | Intrigue (trained) DC 20 | — | +1 Infiltration | +1 Crime | +1 item to Create Forgeries |
| 68 | Town Hall | 2 | Building, Edifice | 2 | 22 RP, 4 L, 4 S | Defense/Industry/Magic/Statecraft (trained) DC 16 | → Castle | — | — | First town hall each turn: Unrest −1. In capital: 3 Leadership activities/PC |
| 69 | Trade Shop | 3 | Building | 1 | 10 RP, 2 L | Trade (trained) DC 18 | → Guildhall | +1 Purchase Commodities | — | Pick a trade; +1 item to associated Crafting |
| 70 | University | 15 | Building, Edifice, Famous | 4 | 78 RP, 18 L, 18 X, 18 S | Scholarship (master) DC 34 | Academy → — | +3 Creative Solution | — | +3 item to Recall Knowledge (Investigate), Researching, Decipher Writing |
| 71 | Wall, Stone | 5 | Infrastructure | — | 4 RP, 8 S | Defense (trained) DC 20 | Wall, Wooden → — | — | — | First stone wall per settlement: Unrest −1. Check one border's wall box |
| 72 | Wall, Wooden | 1 | Infrastructure | — | 2 RP, 4 L | Defense DC 15 | → Wall, Stone | — | — | First wooden wall per settlement: Unrest −1. Check one border's wall box |
| 73 | Watchtower | 3 | Building | 1 | 12 RP, 4 L **or** 4 S | Defense (trained) DC 18 | — | +1 checks to resolve events affecting the settlement | — | First watchtower each turn: Unrest −1 |
| 74 | Waterfront | 8 | Yard | 4 | 90 RP, 10 L | Boating (expert) DC 24 | Pier → — | +1 Go Fishing; +1 Establish Trade Agreement & Rest and Relax (Boating) | — | Must be adjacent to a Water Border. Settlement level +1 for purchases (stacks) |

### 3.5 Kingmaker Companion Guide (companion-gated)

| ID | Structure | Lvl | Traits | Lots | Cost | Construction | Upg. From → To | Item Bonus | Effects |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 76 | Gladiatorial Arena *(requires Amiri)* | 15 | Edifice, Famous, Infamous, Yard | 4 | 58 RP, 10 L, 30 S | Warfare (master) DC 34 | Arena → — | +3 Celebrate Holiday, Hire Adventurers, Quell Unrest (Warfare) | Retrain combat feats in 4 days |
| 77 | Printing House *(requires Linzi's quest)* | 10 | Building, Edifice | 2 | 48 RP, 12 L, 12 X | Industry (master) DC 27 | — | +2 Improve Lifestyle, Quell Unrest | +2 item to Gather Information / Research. Unlocks *The Local Paper* event |

*ID 75 does not exist on AoN.*

---

## 4. Commodity Capacity Summary (kingdom-wide, per structure built)

| Commodity | +1 capacity per |
| --- | --- |
| Food | Granary |
| Lumber | Lumberyard |
| Luxuries | Secure Warehouse |
| Ore | Foundry |
| Stone | Stonemason |

Base capacity by Size: 4 / 8 / 12 / 16 / 20 (see parent §7).

---

## 5. Consumption Modifiers (per settlement)

| Source | Δ Consumption |
| --- | --- |
| Mill adjacent to Water Border | −1 (min 0) |
| Sewer System | −1 |
| Stockyard (≥1) | −1 |
| Farmland hexes in influence | −1 each (kingdom-level offset) |
