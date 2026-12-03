# Reference — Pathfinder 2e Kingmaker Kingdom Rules (Codified)

**Source:** *Kingmaker Adventure Path* Appendix 2: Kingdoms, pg. 506–565 — [Archives of Nethys `Rules.aspx?ID=1739`](https://2e.aonprd.com/Rules.aspx?ID=1739&NoRedirect=1) and sub-pages (retrieved 2026-12-01).
**Scope:** Complete codification of Appendix 2. Catalogs live in companion docs; everything else is in this file. Appendix 3 (Warfare, `ID=1845+`) is a separate appendix and is out of scope.
**Implementation plan:** `kingdom-sheet.md` (how these rules sit on top of FMG's state/cell model).
**Related:** `pathfinder-burg-organizations.md` (PF1e burg-level downtime).

---

## 0. Coverage Audit

Every section of the appendix, where it is codified, and its AoN anchor IDs. "Status" reflects this codification, verified 2026-12-01.

| Appendix 2 section | AoN IDs | Status | Codified in |
| --- | --- | --- | --- |
| Introduction; Working Together; Kingdoms in the Background; Citizen Quests | 1739–1740 | summarized (advice only, no mechanics) | §1 |
| Kingdom Creation (Steps 1–10: concept, charter, heartland, government, scores, details, leaders, first village, skill modifiers, fame/infamy) | 1741–1757 | ✅ full | §2 |
| Leveling Up (XP, max level, advancement table, per-level abilities) | 1758–1773 | ✅ full | §6 |
| Leadership Roles (8 roles, invested roles, vacancy penalties) | 1774 | ✅ full | §5 |
| Kingdom Skills (16 skills, proficiency, untrained/trained activities) | 1775, 1777–1779 (+ `Skills.aspx` 18–33) | ✅ full | §3, §4 |
| Building on Rough Terrain (RP by terrain); Negotiation DCs | sidebars on 1775 | ✅ full | §4.4–4.5 |
| Attempting Kingdom Skill Checks (formula, degrees, modifier types/stacking) | 1776 | ✅ full | §4.1–4.3 |
| Kingdom Feats (17) | 1780 (+ `Feats.aspx` 3908–3924) | ✅ full | §18 |
| Kingdom Rules core (Size, Resource Die, RP, Ruin, Unrest, expansion, diplomacy, trade, Commodities, Terrain Features, Fame/Infamy) | 1781–1793 | ✅ full | §7–§15 |
| Running a Kingdom (phases, steps, activities-by-step) | 1794–1813 | ✅ full | §16 |
| Gaining Kingdom Experience (hex, milestone, event, surplus RP) | 1814–1818 | ✅ full | §17 |
| Settlements (level, Urban Grid, borders, navigation, types, influence, founding, structures/overcrowding/rubble, stat-block format) | 1819–1838 | ✅ full | §19 + `kingmaker-settlements-structures.md` §1–2 |
| Structure catalog (76 structures) | `KMStructures.aspx` 1–77 (75 n/a) | ✅ full | `kingmaker-settlements-structures.md` §3 |
| Kingdom Activities (41; army activities are Appendix 3) | `Actions.aspx` 1371–1411 | ✅ full | `kingmaker-kingdom-activities.md` |
| Kingdom Events (framework, d% table, 45 events) | 1839–1844, `KMEvents.aspx` 1–45 | ✅ full | `kingmaker-kingdom-events.md` |
| *Read All About It* (Companion Guide activity) | not on AoN | ⚠ referenced only | activities doc §7 |
| Appendix 3: Warfare (armies, Kingdom army activities) | 1845+ | ⛔ separate appendix | — |

---

## 1. Framing (IDs 1739–1740)

- The kingdom is treated as an **additional character**; all kingdom play happens in **downtime** via **Kingdom turns** at the end of each in-game month.
- Rules assume cooperative play: all PCs hold leadership roles and act in the kingdom's interest.
- GM-only content: quest sidebars and the Kingdom Events section.
- "Kingdom" is a generic term for the PCs' nation; titles and gender have no mechanical role.

---

## 2. Kingdom Creation (IDs 1741–1757)

### 2.1 Ability Scores (IDs 1742–1747)
Four scores, **each starts at 10**. Boosts +2, flaws −2 (applied like character ability boosts/flaws). Modifiers as per CRB Table 1-1.

| Score | Measures |
| --- | --- |
| **Culture** | Dedication to arts, sciences, religion, reason, learning |
| **Economy** | Day-to-day work of making, building, buying, selling |
| **Loyalty** | Collective will, spirit, trust, camaraderie |
| **Stability** | Physical health: infrastructure, buildings, welfare, protection |

### 2.2 Step 1 — Concept: group decides the kingdom's identity (no mechanics).

### 2.3 Step 2 — Charter (ID 1749) — permanent boosts/flaw

| Charter | Boosts | Flaw | Kingmaker flavor |
| --- | --- | --- | --- |
| **Conquest** | Loyalty + one free | Culture | vs. Pitax |
| **Expansion** | Culture + one free | Stability | ally of Restov |
| **Exploration** | Stability + one free | Economy | border wilderness, debt |
| **Grant** | Economy + one free | Loyalty | sponsor's citizens employed |
| **Open** | one free | none | no sponsor |

The free boost may go to any score the charter does not specifically affect.

### 2.4 Step 3 — Heartland (ID 1750)
The kingdom starts as **one hex** (containing the capital). The heartland's terrain feature grants one boost; if multiple features, pick one. Determines **Favored Land** terrain (§6.3).

| Heartland terrain | Boost |
| --- | --- |
| Forest or Swamp | Culture |
| Hill or Plain | Loyalty |
| Lake or River | Economy |
| Mountain or Ruins | Stability |

### 2.5 Step 4 — Government (ID 1751) — 3 boosts, 2 trained skills, 1 bonus feat. Cannot be changed in play.

| Government | Boosts | Trained skills | Bonus feat |
| --- | --- | --- | --- |
| Despotism | Stability, Economy + free | Intrigue, Warfare | Crush Dissent |
| Feudalism | Stability, Culture + free | Defense, Trade | Fortified Fiefs |
| Oligarchy | Loyalty, Economy + free | Arts, Industry | Insider Trading |
| Republic | Stability, Loyalty + free | Engineering, Politics | Pull Together |
| Thaumocracy | Economy, Culture + free | Folklore, Magic | Practical Magic |
| Yeomanry | Loyalty, Culture + free | Agriculture, Wilderness | Muddle Through |

The free boost may not duplicate the two fixed boosts.

### 2.6 Step 5 — Finalize Scores (ID 1752)
Choose **two different** scores for additional boosts, then total: `score = 10 + 2·boosts − 2·flaws`.

### 2.7 Step 6 — Initial Statistics (ID 1753)

| Stat | Initial |
| --- | --- |
| Level / max level | 1 / party level |
| Size | 1 |
| Resource Dice | 5d4 (level + 4) |
| Control DC | 14 |
| Consumption | 0 |
| Unrest | 0 |
| Ruins | all 0 points, threshold 10, penalty 0 |
| Commodities | 0 each; storage cap 4 each |

### 2.8 Step 7 — Leaders (ID 1754)
Assign each PC a different leadership role; NPCs fill the rest. **Invest 4 roles** (PC roles first) → +1 status bonus to checks using each invested role's key ability. Each invested leader grants **trained** rank in a different skill (not one already trained by government; cannot be reassigned later). After founding, changes require **New Leadership**.

### 2.9 Step 8 — First Village (ID 1755)
The capital is founded in the heartland hex (skip founding Steps 1–2). **+40 XP**. Place any pre-existing structures; no new builds before the first turn.

### 2.10 Step 9 — Skill Modifiers (ID 1756)

```
skill modifier = key ability modifier + proficiency bonus + status bonus (invested roles)
proficiency bonus: untrained +0 · trained = level + 2 · (expert/master/legendary only from lvl 3+, §6.3)
```

### 2.11 Step 10 — Fame or Infamy (ID 1757)
Choose **Fame** or **Infamy** (§15). No alignment tracking.

---

## 3. Kingdom Skills (IDs 1775–1779)

16 skills. "Trained-only" activities cannot be attempted without at least trained rank. Activity details: `kingmaker-kingdom-activities.md`.

| Skill | Key ability | Activities usable untrained | Trained-only activities |
| --- | --- | --- | --- |
| Agriculture | Stability | Establish Farmland, Harvest Crops | — |
| Arts | Culture | Craft Luxuries | Create a Masterpiece, Repair Reputation (Corruption) |
| Boating | Economy | Go Fishing | — |
| Defense | Stability | Fortify Hex, Provide Care | — |
| Engineering | Stability | Build Roads, Demolish, Establish Work Site | Irrigation, Repair Reputation (Decay) |
| Exploration | Economy | Abandon Hex, Claim Hex, Clear Hex, Hire Adventurers | — |
| Folklore | Culture | Celebrate Holiday | — |
| Industry | Economy | Trade Commodities | Relocate Capital |
| Intrigue | Loyalty | Infiltration | Clandestine Business, Repair Reputation (Strife) |
| Magic | Culture | Supernatural Solution | Prognostication |
| Politics | Loyalty | Improve Lifestyle | — |
| Scholarship | Culture | Creative Solution | — |
| Statecraft | Loyalty | Tap Treasury, Send Diplomatic Envoy | Request Foreign Aid |
| Trade | Economy | Capital Investment, Purchase Commodities | Collect Taxes, Manage Trade Agreements, Repair Reputation (Crime) |
| Warfare | Loyalty | — | — (Appendix 3) |
| Wilderness | Stability | Gather Livestock | — |

**General (multi-skill) activities:** Focused Attention (any skill, DC 20) · New Leadership (Intrigue/Politics/Statecraft/Warfare) · Quell Unrest (Arts/Folklore/Intrigue/Magic/Politics/Warfare; never the same skill twice in a row) · Establish Trade Agreement (Trade; Boating if a navigable river connects; Magic if Master+) · Establish Settlement (Engineering/Industry/Politics/Scholarship) · Rest and Relax (Arts/Boating/Scholarship/Trade/Wilderness) · Pledge of Fealty (Intrigue/Statecraft/Warfare, trained) · Repair Reputation (Arts/Trade/Engineering/Intrigue by Ruin, trained).

**Proficiency caps:** at level 1, at most **6 trained skills** (2 from government + 4 from invested leaders). Proficiency choices are permanent.

---

## 4. Kingdom Skill Checks (ID 1776–1777)

### 4.1 Formula and Degrees
```
result      = d20 + skill modifier
skill mod   = key ability modifier + proficiency bonus + other bonuses − penalties
CS: ≥ DC+10 · S: ≥ DC · F: < DC · CF: ≤ DC−10
natural 20: improve one degree · natural 1: worsen one degree (never beyond critical)
```
A critical success on any Kingdom skill check grants **+1 Fame/Infamy** (capped). **Basic check** = vs. the kingdom's **Control DC**.

### 4.2 Modifier Types
Different types stack; same type → only the highest bonus and the worst penalty apply. **Exception:** item bonuses from identical structures stack up to the settlement's Max Item Bonus.

| Type | Sources |
| --- | --- |
| Proficiency | skill rank |
| Circumstance | events, activities, level abilities |
| Item | settlement structures (influence area; **capital = kingdom-wide**), Ruin penalties |
| Status | invested leadership roles, feats, long-term events, **Unrest** |
| Vacancy | always penalties (§5) |

### 4.3 Control DC (IDs 1758–1759)
`Control DC = base (by level, §6.1) + Size modifier (§7)`. Event DCs: `Control DC + event modifier`.

### 4.4 Building on Rough Terrain — RP cost by the hex's most inhospitable terrain
Mountains **12** · Swamps **8** · Forests **4** · Hills **2** · Plains **1**. Applies to Clear Hex, Fortify Hex, Build Roads, Establish Work Site, Irrigation.

### 4.5 Negotiation DCs (Kingmaker groups; ±2 for friendly/antagonistic play)
Candlemere Lizardfolk 22 · Fort Drelev 30 · Greengripe 24 · M'botuu 32 · Nomen Centaurs 26 · Pitax 28 · Rostland 15 · Sootscale Kobolds 20 · Tiger Lords 36 · Tok-Nikrat 18 · Varnhold 12.

---

## 5. Leadership Roles (ID 1774)

Eight roles; one per character. Leaders must spend **1 week of downtime per turn** in the role, or choose: lose one of their Leadership activities this turn, **or** take the vacancy penalty until the next turn. Unassigned roles always incur the penalty. NPCs cannot perform activities, so an NPC who missed downtime takes the penalty.

| Role | Key ability | Vacancy penalty | New Leadership affinity (+2 circumstance) |
| --- | --- | --- | --- |
| Ruler | Loyalty | −1 to all checks (stacks with other vacancy penalties); +1d4 Unrest at turn start; Control DC +2 | Politics |
| Counselor | Culture | −1 to all Culture-based checks | Politics |
| General | Stability | −4 to Warfare activities | Warfare |
| Emissary | Loyalty | −1 to all Loyalty-based checks | Intrigue |
| Magister | Culture | −4 to Warfare activities | Statecraft |
| Treasurer | Economy | −1 to all Economy-based checks | Intrigue |
| Viceroy | Economy | −1 to Stability-based checks | Statecraft |
| Warden | Stability | −4 to Region activities | Warfare |

**Invested roles:** 4 chosen at creation; reselectable at the start of each turn (New Leadership; any result but CF). Benefit: **+1 status** (+2 at lvl 8, +3 at lvl 16) to checks using the role's key ability. Companion Guide companions auto-invest their roles.

**PC event bonus:** if an event's named Leader is a PC not incurring a vacancy penalty: **+1 circumstance** (+2 at lvl 9, +3 at lvl 15).

---

## 6. Leveling Up (IDs 1758–1773)

### 6.1 XP and Advancement
End of turn: if XP ≥ 1,000 and level < party level → level +1, XP −1,000 (max one level per turn). Armies level with the kingdom.

| Level | Control DC | Features |
| --- | --- | --- |
| 1 | 14 | Charter, government, heartland, initial proficiencies, favored land, village construction |
| 2 | 15 | Kingdom feat |
| 3 | 16 | Town construction, skill increase |
| 4 | 18 | Expansion expert, fine living, Kingdom feat |
| 5 | 20 | Ability boosts, ruin resistance, skill increase |
| 6 | 22 | Kingdom feat |
| 7 | 23 | Skill increase |
| 8 | 24 | Experienced leadership +2, Kingdom feat, ruin resistance |
| 9 | 26 | Expansion expert (Claim Hex 3×/turn), city construction, skill increase |
| 10 | 27 | Ability boosts, Kingdom feat, life of luxury |
| 11 | 28 | Ruin resistance, skill increase |
| 12 | 30 | Civic planning, Kingdom feat |
| 13 | 31 | Skill increase |
| 14 | 32 | Kingdom feat, ruin resistance |
| 15 | 34 | Ability boosts, metropolis construction, skill increase |
| 16 | 35 | Experienced leadership +3, Kingdom feat |
| 17 | 36 | Ruin resistance, skill increase |
| 18 | 38 | Kingdom feat |
| 19 | 39 | Skill increase |
| 20 | 40 | Ability boosts, envy of the world, Kingdom feat, ruin resistance |

### 6.2 Ability Boosts (ID 1768) — levels 5/10/15/20: boost two different scores (+2 below 18, +1 at 18+; may exceed 18).

### 6.3 Skill Increases (ID 1765) — levels 3, 5, 7, … : untrained→trained or trained→expert; expert→master from lvl 7; master→legendary from lvl 15.

### 6.4 Level Abilities
- **Favored Land (1, ID 1762):** once per turn, two Region activities in the same heartland-terrain hex at −2 to their checks.
- **Settlement Construction (ID 1763):** village 1 · town 3 · city 9 · metropolis 15 (§19).
- **Kingdom Feats (ID 1764):** at 2 and every 2 levels (§18).
- **Expansion Expert (4/9, ID 1766):** +2 circumstance to Claim Hex; 2 claims/turn, 3 at level 9.
- **Fine Living (4, ID 1767):** PCs live Fine for free in the kingdom; +1 circumstance to Craft / Earn Income there.
- **Ruin Resistance (5/8/11/14/17/20, ID 1769):** +2 threshold to one Ruin and reset its penalty to 0 (§9.3).
- **Experienced Leadership (8/16, ID 1770):** invested-role status bonus +2 / +3.
- **Life of Luxury (10, ID 1771):** Extravagant living; +2 circumstance to Craft / Earn Income.
- **Civic Planning (12, ID 1772):** one settlement per turn may take two Civic activities.
- **Envy of the World (20, ID 1773):** ignore the first Unrest/Ruin increase each turn; further ignores cost 1 Fame/Infamy. Max Fame/Infamy +1.

---

## 7. Kingdom Size (ID 1781)

Size = total claimed hexes. Population is a function of Size with no mechanical effect. Reaching Size 10/25/50/100 grants milestone XP (§17).

| Size | Type of Nation | Resource Die | Control DC Modifier | Commodity Storage (per type) |
| --- | --- | --- | --- | --- |
| 1–9 | Territory | 1d4 | +0 | 4 |
| 10–24 | Province | 1d6 | +1 | 8 |
| 25–49 | State | 1d8 | +2 | 12 |
| 50–99 | Country | 1d10 | +3 | 16 |
| 100+ | Dominion | 1d12 | +4 | 20 |

Storage is per Commodity; specialized structures add per-type capacity (settlements doc §4). Size loss immediately re-derives the tier (§11).

---

## 8. Resource Die & Resource Points (IDs 1782–1783)

```
Resource Dice = kingdom level + 4 + bonus dice − penalty dice   (min 0)
RP (turn start) = Σ rolls of (level + 4) dice of the Size-tier type
```
- RP is rolled fresh each turn (§16.1 Step 3); unspent RP → XP **1:1**, max **120 XP/turn**.
- **Debt rule:** if forced to spend RP you lack, spend all RP and **+1 to a Ruin of the PCs' choice**.
- Bonus/penalty dice come from activities and events (see activities/events docs) and apply at the start of the **next** turn.

---

## 9. Ruin (ID 1784)

| Ruin | Opposes | Item penalty applies to |
| --- | --- | --- |
| Corruption | Culture | all Culture checks |
| Crime | Economy | all Economy checks |
| Decay | Stability | all Stability checks |
| Strife | Loyalty | all Loyalty checks |

### 9.1 Points, Threshold, Penalty
- Points persist across turns; changed by activities/events.
- **Threshold** starts at **10** (+2 per Ruin Resistance pick).
- **Overflow:** `if points > threshold: points −= threshold; penalty += 1`.
- **Penalty** is an item penalty on the opposed ability's checks (can be reduced to 0, never negative).

### 9.2 Reducing
- **Ruin Resistance** (6 uses per campaign): +2 threshold, penalty → 0.
- **Repair Reputation** (CS: points −2 and penalty −1; S: points −1).
- **Overflow refund:** if points would be reduced while at 0, attempt a **DC 16 flat check**; success → penalty −1 (min 0).
- Other activities/events as listed.

---

## 10. Unrest (ID 1785)

Persistent; adjusted by activities/events and Upkeep (§16.1 Step 2).

| Unrest | Status penalty to all kingdom checks |
| --- | --- |
| ≥ 1 | −1 |
| ≥ 5 | −2 |
| ≥ 10 | −3 |
| ≥ 15 | −4 |

**Upkeep consequences:** Unrest ≥ 10 at Upkeep → +1d10 Ruin points (split freely) and a **DC 11 flat check** or lose one PC-chosen hex. **Unrest ≥ 20 → anarchy:** only Quell Unrest may be attempted; all results worsened one degree. (Endure Anarchy feat: threshold 24.)

---

## 11. Expanding a Kingdom (IDs 1786–1787)

Growth is one hex at a time via Region activities (**Claim Hex**, **Clear Hex**) in the Activity phase.

### 11.1 Losing Hexes
1. Lose all terrain-improvement benefits in the hex.
2. Settlements there become **Freeholds**.
3. Monsters may move in; reclaiming may need clearing.
4. Size −1 (re-derive tier stats).

**Broken contiguity:** the part containing the capital is the *primary territory*; other parts are *secondary territories*: −4 circumstance on checks for issues there; **+1 Unrest** at each turn start while any exist; reconnecting via ≥1 hex merges them.

**Collapse:** at 0 hexes, the next turn must claim ≥1 hex and establish/claim ≥1 settlement, or the kingdom is destroyed (new charter adventure).

---

## 12. Diplomatic Relations & Trade Agreements (IDs 1788–1789)

- Relations require a successful **Send Diplomatic Envoy**; record the group. Unlocks **Establish Trade Agreement** and **Request Foreign Aid**.
- Trade agreements require a successful **Establish Trade Agreement** with a related group. No route tracking; distance irrelevant.

---

## 13. Commodities (ID 1790)

| Commodity | Uses | Sources |
| --- | --- | --- |
| Food | Pay Consumption (Upkeep); famines; feed armies | Harvest Crops, Go Fishing, Gather Livestock |
| Lumber | Build structures | Work Site (lumber camp) |
| Luxuries | Specialized structures; high-stakes/magical events | Adventuring, Craft Luxuries, events |
| Ore | Build structures | Work Site (mine) |
| Stone | Build structures | Work Site (quarry) |

Also from events, exploration, quests, **Purchase Commodities**, trade agreements. Cap per type by Size (+structures); **excess is lost**. **Trade Commodities** converts them to next-turn Resource Dice.

---

## 14. Terrain Features (ID 1791)

One feature per hex; replacing requires **Clear Hex** unless stated.

| Feature | Effect |
| --- | --- |
| **Bridge** | No extra RP to Build Roads in the hex; a settlement here may start with a Bridge structure on one water border |
| **Farmland** | Created only by Establish Farmland. Each Farmland hex within a settlement's influence: Consumption −1. No settlements in Farmland hexes. Destruction removes it; re-establish to restore |
| **Freehold** | Independent settlement (any size). Joins via **Pledge of Fealty**: add it and its structures; **no XP** for pre-existing improvements |
| **Landmark** | On claim: Unrest −1d4; +2 circumstance to Culture- and Economy-based checks until end of next turn. First Landmark: **40 XP** |
| **Refuge** | On claim: one Ruin −1; +2 circumstance to Loyalty- and Stability-based checks until end of next turn. First Refuge: **40 XP**. Creature lairs may qualify once cleared/allied |
| **Resource** | Dense Lumber/Ore/Stone source; a matching Work Site here produces **2**/turn |
| **Ruins** | After Claim + Clear: may seed the listed structure at **half** cost |
| **Settlement** | See §19 |
| **Structure** | Clearing the hex adds the listed structure to a settlement founded there **free** |
| **Work Site** | 1 Lumber/Stone/Ore per turn (2 in a Resource hex); accrues in Upkeep; may coexist with a Resource feature when harvesting it; destruction removes it, re-establish to restore |

---

## 15. Fame & Infamy (IDs 1792–1793)

Chosen at creation; only the matching track is tracked (structures' Famous/Infamous traits must match).

- **Max 3** (4 with Envy of the World). **Unspent points are lost at end of turn.** Spending requires party agreement; not an action.
- **Spend 1:** reroll a Kingdom skill check, keep the second result (fortune; one per check).
- **Spend all:** avert anarchy (Unrest set to 19) or a Ruin-penalty increase (points set to threshold).

**Earning:** +1 at the start of each turn · +1 per critical success on a Kingdom skill check · +1 when building a matching Famous/Infamous structure (−1 if opposing) · **Create a Masterpiece** (once/turn) · GM-awarded noteworthy acts (+1 next turn).

---

## 16. Running a Kingdom — The Turn (IDs 1794–1813)

A Kingdom turn occurs at the end of each in-game month. Phases and steps:

### 16.1 Upkeep Phase (ID 1795)
1. **Assign Leadership Roles (ID 1796).** New Leadership as often as desired; determine vacancy penalties (unassigned roles, or leaders who missed downtime → lose one Leadership activity or take the penalty). *Earn 1 Fame/Infamy at the start of the turn.*
2. **Adjust Unrest (ID 1797).** First turn: Unrest 0, skip. Otherwise +1 per Overcrowded settlement, +1 if at war, + ongoing event adjustments. Then apply the ≥10 and ≥20 consequences (§10).
3. **Resource Collection (ID 1798).** Dice = level + 4 + bonus − penalty (min 0); roll → RP. Gather Work Site Commodities (1, or 2 in Resource hexes); overflow beyond storage is lost.
4. **Pay Consumption (ID 1799).** First turn: 0. Otherwise:
   ```
   Consumption = Σ settlement Consumption + Σ army Consumption − Farmland hexes in settlement influence + event modifiers
   ```
   Pay Food equal to it; each unpaid point → **5 RP** or **+1d4 Unrest**.

### 16.2 Commerce Phase (ID 1800)
1. **Collect Taxes (ID 1801).** Collect Taxes once, **or** DC 11 flat check → Unrest −1.
2. **Approve Expenses (ID 1802).** Improve Lifestyle and/or Tap Treasury.
3. **Tap Commodities (ID 1803).** Trade Commodities.
4. **Manage Trade Agreements (ID 1804).** Manage Trade Agreements.

### 16.3 Activity Phase (ID 1805)
1. **Leadership Activities (ID 1806).** Each PC leader: up to **3** Leadership activities if the capital has a Castle, Palace, or Town Hall, else **2**. Same activity once per leader per turn unless stated.
2. **Region Activities (ID 1807).** Up to **3** collectively (+ Expansion Expert, Favored Land, New Subjects event).
3. **Civic Activities (ID 1808).** **1 per settlement** (+ Civic Planning at 12).
4. **Army Activities.** War only (Appendix 3).

### 16.4 Event Phase (ID 1809)
1. **Check for Random Event (ID 1810).** **DC 16 flat**; failure → DC −5 next turn; an event resets it to 16.
2. **Event Resolution (ID 1811).** Resolve random/story events.
3. **Apply Kingdom XP (ID 1812).** +30 XP per random event; milestone for first turn spending 100 RP (+80); unspent RP → XP (cap 120).
4. **Increase Kingdom Level (ID 1813).** XP ≥ 1,000 → level +1.

---

## 17. Kingdom Experience (IDs 1814–1818)

| Source | XP |
| --- | --- |
| Each newly claimed hex | 10 (kept if lost; reclaiming gives nothing) |
| Random event | 30 |
| Story event | GM-set (usually more) |
| Unspent RP at turn end | 1 per RP, max 120/turn |

**Milestones (once each):** 40 — first Landmark · first Refuge · first village · Size 10 · 60 — first diplomatic relations · first town · all 8 roles assigned · Size 25 · 80 — first trade agreement · first city · Size 50 · spend 100 RP in a turn · 120 — first metropolis · Size 100.

---

## 18. Kingdom Feats (ID 1780; `Feats.aspx` 3908–3924)

Gained at level 2 and every 2 levels. Prerequisite: feat level ≤ kingdom level and listed prerequisites met. Fortune-tagged feats are fortune effects.

| Feat | Lvl | Prereq. | Effect |
| --- | --- | --- | --- |
| Civil Service | 1 | — | One role's vacancy penalty no longer applies (changeable via New Leadership); +2 status to New Leadership |
| Cooperative Leadership | 1 | — | Focused Attention aid bonus +3; at 11: aided CF → F, F → S if expert+ |
| Crush Dissent | 1 | trained Warfare | Once/turn when gaining Unrest: basic Warfare check cancels it (CF doubles); +1 status vs. internal-strife events (e.g., Feud) |
| Endure Anarchy | 3 | Loyalty 14 | Unrest-reducing activities reduce an extra 1 when Unrest ≥ 6; anarchy at 24 instead of 20 |
| Fame and Fortune | 11 | — | Critical success on a Kingdom check during the Activity phase → +1 bonus Resource Die next turn |
| Fortified Fiefs | 1 | trained Defense | +2 circumstance to Fortify Hex and building/repairing Barracks, Castle, Garrison, Keep, walls; +1 status on checks during events attacking settlement defenses |
| Free and Fair | 7 | — | +2 circumstance to Loyalty checks in New Leadership / Pledge of Fealty; on F/CF there spend 2 RP to reroll without the bonus (fortune) |
| Insider Trading | 1 | trained Industry | +1 status to Establish Work Site, Establish Trade Agreement, Trade Commodities; +1 bonus Resource Die every turn |
| Inspiring Entertainment | 3 | Culture 14 | Unrest checks may use Culture instead of Loyalty; +2 status to Culture checks while Unrest ≥ 1 |
| Kingdom Assurance | 1 | trained in ≥3 skills | Choose a trained skill: once/turn take **10 + proficiency bonus** instead of rolling (no other modifiers). Repeatable |
| Liquidate Resources | 3 | Economy 14 | First time per turn a forced RP expense would hit 0: keep 1 RP and treat as paid; next turn roll 4 fewer Resource Dice |
| Muddle Through | 1 | trained Wilderness | Two Ruin thresholds +1, one +2 |
| Practical Magic | 1 | trained Magic | +1 status to Magic; Magic may substitute for Engineering; Hire Adventurers costs 1 RP |
| Pull Together | 1 | trained Politics | Once/turn on a Kingdom critical failure: DC 11 flat check (→ CF becomes F); +5 per use, −1 per unused turn (min 11) |
| Quality of Life | 7 | — | First Luxuries gain each turn +1; settlements count +1 level for magic items sold |
| Quick Recovery | 3 | Stability 14 | +4 status to checks ending ongoing harmful events |
| Skill Training | 1 | — | Trained rank in a new skill. Repeatable |

---

## 19. Settlements (IDs 1819–1838) — summary

Full rules and the 76-structure catalog: `kingmaker-settlements-structures.md`.

- **Urban Grid:** 3×3 blocks × 2×2 lots (36 lots). Village 1 block · Town 2–4 · City 9 · Metropolis 10+ (multiple grids).
- **Borders:** Land (default) / Water (lake/river/swamp hex; chosen at founding) / Walled. No Land Borders → cumulative −1 item on Trade checks unless a Water Border has a Bridge. Island (all Water) → influence 0 until bridged.
- **Navigation:** 15 min per lot/border; 5 min with Paved Streets; 1 hour across an unbridged Water Border.
- **Types:** Village (lvl 1; Consumption 1; max item +1; influence 0) · Town (3; 2; +1; 1 hex) · City (9; 4; +2; 2 hexes) · Metropolis (15; 6; +3; 3 hexes). Growth requires the settlement not be Overcrowded (§19 of the settlements doc).
- **Influence:** hexes around the settlement; structures' item bonuses apply within influence, **capital structures kingdom-wide**.
- **Structures:** traits Building/Yard/Infrastructure/Edifice/Residential/Famous/Infamous; Residential lots ≥ blocks with structures or **Overcrowded** (+1 Unrest/turn). Rubble blocks building until Demolished. Build via **Build Structure** (Civic), repair at half cost (+2 item), upgrade by paying the cost difference.

---

## 20. Activities & Events — summary

- **41 kingdom activities** by step: `kingmaker-kingdom-activities.md` (Upkeep 1 · Commerce 5 · Leadership 21 · Region 12 · Civic 2). *Recruit Army* and other army activities belong to Appendix 3: Warfare (out of scope).
- **45 events** + framework: `kingmaker-kingdom-events.md`. Event DC = Control DC + modifier; 30 XP each; Continuous events persist until their Resolution.

---

## 21. State Schema (implementation-oriented sketch)

The full model, FMG data mapping, and UI plan are in `kingdom-sheet.md`. Minimal core:

```ts
export type KingdomAbility = "culture" | "economy" | "loyalty" | "stability";
export type RuinKind = "corruption" | "crime" | "decay" | "strife";
export type Commodity = "food" | "lumber" | "luxuries" | "ore" | "stone";
export type KingdomSkill = "agriculture" | "arts" | "boating" | "defense" | "engineering" | "exploration" | "folklore" |
  "industry" | "intrigue" | "magic" | "politics" | "scholarship" | "statecraft" | "trade" | "warfare" | "wilderness";
export type LeadershipRole = "ruler" | "counselor" | "general" | "emissary" | "magister" | "treasurer" | "viceroy" | "warden";

export interface KingdomRuin { points: number; threshold: number; penalty: number }

export interface KingdomSheet {
  name: string;
  level: number; xp: number;                      // level ≤ party level; 1000 XP per level
  charter?: "conquest" | "expansion" | "exploration" | "grant" | "open";
  government?: "despotism" | "feudalism" | "oligarchy" | "republic" | "thaumocracy" | "yeomanry";
  heartland?: "forest" | "swamp" | "hill" | "plain" | "lake" | "river" | "mountain" | "ruins";
  abilities: Record<KingdomAbility, number>;     // start 10
  proficiencies: Partial<Record<KingdomSkill, "trained" | "expert" | "master" | "legendary">>;
  feats: string[];
  leaders: Partial<Record<LeadershipRole, { name: string; isPc: boolean; invested: boolean }>>;
  size: number;                                   // claimed hexes → tier stats
  rp: number; bonusDice: number; penaltyDice: number;
  commodities: Record<Commodity, number>;
  unrest: number;
  ruins: Record<RuinKind, KingdomRuin>;
  fameInfamy: "fame" | "infamy"; famePoints: number;
  hexes: KingdomHex[];                            // claimed territory, features, improvements
  relations: string[]; tradeAgreements: string[];
  turn: number; phase: "upkeep" | "commerce" | "activity" | "event";
  activeEvents: string[]; log: string[];
}
```

Derived: `controlDc = BASE_DC[level] + SIZE_TIER(size).dcMod` · `resourceDie = SIZE_TIER(size).die` · `storage = SIZE_TIER(size).storage + structureBonuses` · `skillMod = abilityMod + proficiency + status(invested) − ruinPenalty − unrestPenalty − vacancyPenalty`.
