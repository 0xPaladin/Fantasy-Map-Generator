# Reference — Pathfinder 2e Kingmaker Kingdom Events (Codified)

**Source:** *Kingmaker Adventure Path* Appendix 2, pg. 553–565 — [Archives of Nethys `Rules.aspx?ID=1839`](https://2e.aonprd.com/Rules.aspx?ID=1839) and [`KMEvents.aspx` IDs 1–45](https://2e.aonprd.com/KMEvents.aspx) (retrieved 2026-12-01).
**Parent:** `kingmaker-kingdom-rules.md` (§16 Event phase; §4 check math). GM-only content in the original; codified here for tooling.

---

## 1. Event Framework (IDs 1839–1843)

- **Story events** are resolved when the plot triggers them (during regular play, usually downtime). **Random events** occur in the **Event phase**.
- **Check for a random event:** DC 16 flat check. Failure → next turn's DC −5. Once an event occurs, DC resets to 16. Several events may occur in one turn (players pick the order).
- **Event DC = Control DC + event's level modifier.**
- **XP:** 30 XP for any random event (story events: GM-set, usually more), regardless of outcome.
- **Traits:** `Beneficial` · `Dangerous` · `Continuous` (persists across turns until its **Resolution** is met) · `Hex` (specific hex) · `Settlement` (specific settlement) — item bonuses for Hex/Settlement events come only from structures influencing that hex / in that settlement. `Fortune`.
- **Location** entries tell the GM where a Hex/Settlement event lands; omit for kingdom-wide events. If the precondition cannot be met (e.g., no Farmland), the event does not occur.
- **Kingdom Skill / Leader:** the listed skill resolves the event. If the named leadership role is held by a **PC** not incurring a vacancy penalty: **+1 circumstance** (+2 at kingdom lvl 9, +3 at lvl 15). The General never appears as an event leader.
- Results: **CS / S / F / CF**. "Increase X by 1" on a Ruin means Ruin points (overflow rule in parent §9 applies). Resource Dice (RD) modifiers apply at the start of the **next** turn.
- Structure references (Dump, Sewer, Cemetery, Museum, etc.) are in `kingmaker-settlements-structures.md`.

---

## 2. Random Kingdom Events Table (ID 1843)

| d% | Event | d% | Event |
| --- | --- | --- | --- |
| 1–3 | Archaeological Find | 50–51 | Land Rush |
| 4–5 | Assassination Attempt | 52–54 | Local Disaster |
| 6–7 | Bandit Activity | 55–57 | Monster Activity |
| 8–10 | Boomtown | 58 | Natural Disaster |
| 11–14 | Building Demand | 59–61 | Nature's Blessing |
| 15–17 | Crop Failure | 62–64 | New Subjects |
| 18–19 | Cult Activity | 65–67 | Noblesse Oblige |
| 20–22 | Diplomatic Overture | 68–70 | Outstanding Success |
| 23–25 | Discovery | 71–72 | Pilgrimage |
| 26–27 | Drug Den | 73–74 | Plague |
| 28 | Economic Surge | 75–78 | Political Calm |
| 29–31 | Expansion Demand | 79–81 | Public Scandal |
| 32–34 | Festive Invitation | 82 | Remarkable Treasure |
| 35–37 | Feud | 83 | Sacrifices |
| 38–39 | Food Shortage | 84–85 | Sensational Crime |
| 40–42 | Food Surplus | 86–90 | Squatters |
| 43–44 | Good Weather | 91–92 | Undead Uprising |
| 45–46 | Inquisition | 93–95 | Unexpected Find |
| 47–49 | Justice Prevails | 96–97 | Vandals |
| | | 98–99 | Visiting Celebrity |
| | | 100 | Wealthy Immigrant |

Companion Guide events (not on the d% table; triggered by story): **Barbarian Immigrants (42), The Local Paper (43), Special Edition (44), Monster Hunt (41), Goblin Backlash (45)**.

---

## 3. Event Catalog

Format: **Name** (ID) · level modifier · traits · **Location** · *Skill; Leader* → outcomes · Resolution · Special.

### 3.1 A–C

**Archaeological Find** (1) · +0 · Beneficial, Hex · *Exploration; Viceroy*
Location: a claimed hex outside settlement influence.
- **CS** Ancient Kellid find: Unrest −1d4; +2 circumstance to Culture- and Economy-based checks until end of next turn; if any settlement has a Museum, Unrest −1 more.
- **S** Old Taldan camp: Unrest −2.
- **F** Nothing of note.
- **CF** Archaeologists lost: Unrest +1d4, Decay +1. May retry as a Region activity (Exploration, DC +2).

**Assassination Attempt** (2) · +1 · Dangerous · *Intrigue; Warden*
GM picks the plot's origin; DC 11 flat check → success: target is an NPC leader; failure: a friendly notable NPC.
- **CS** Unrest −1d4; one Ruin −1.
- **S** Target unharmed.
- **F** Target harmed: Unrest +1d4; if a leader, removed from the role until end of next turn.
- **CF** NPC slain: Unrest +2d4, Decay +1d4; role vacant.
*Special:* at war → modifier +3.

**Bandit Activity** (3) · +1 · Continuous, Dangerous · *Defense; Warden*
- **CS** Unrest −1d4; +1 circumstance to Economy-based checks next turn.
- **S** RD −1 next turn.
- **F** Unrest +1; RD −4 next turn.
- **CF** Unrest +1d4; one Ruin +1; RD halved or −4 (lower) next turn.
Resolution: CS, or a side quest.

**Boomtown** (4) · +0 · Beneficial, Settlement · *Trade; Treasurer*
Location: smallest settlement.
- **CS** +4 RD next turn; all structure item bonuses in the settlement doubled for that turn (may exceed the cap).
- **S** +2 RD next turn; one structure's item bonus doubled.
- **F** +1 RD next turn.
- **CF** RD −2 next turn.
*Special:* settlement without a Dump → result worsened one degree.

**Building Demand** (5) · −1 · Continuous, Dangerous, Settlement · *Politics; Viceroy*
Location: largest settlement. Citizens demand a structure be built or demolished (50/50). Committing the settlement's Civic activities to the demand skips the check.
- **CS** Demand dropped.
- **S** Unrest +1.
- **F** Unrest +1; RD −2 next turn.
- **CF** As F, plus Decay +1.
Resolution: S/CS, or completing the demanded build/demolition.

**Crop Failure** (6) · +0 · Dangerous, Hex · *Agriculture; Treasurer*
Location: a Farmland hex (none → no effect).
- **CS** Contained.
- **S** Consumption +1 next turn.
- **F** Consumption +(1d4+1) next turn.
- **CF** As F and the Farmland is destroyed.

**Cult Activity** (7) · +1 · Continuous, Dangerous, Settlement · *Intrigue (locate), then Folklore (defeat); Magister*
Location: secret settlement. Two-stage: Intrigue each turn until found, then Folklore each turn until defeated.
- **Intrigue CS** Headquarters found; Folklore DC −5. **S** Found (no DC reduction); Unrest +1. **F** Unrest +1. **CF** Unrest +1d4, Corruption +1.
*Special:* Sewer System in the settlement → −2 item on the Intrigue check. Chapter 5 → modifier +3.

### 3.2 D–F

**Diplomatic Overture** (8) · +0 · Beneficial · *Statecraft; Emissary*
A random group (Negotiation DC sidebar) sends an ambassador. No relations → the kingdom may immediately Send Diplomatic Envoy instead.
- **CS** Choose two: +5 Commodities (choice), +2 RD next turn, or auto trade agreement.
- **S** Choose one.
- **F** Nothing.
- **CF** Bribe with 5 Commodities or 10 RP, or lose relations (re-establish at −2).

**Discovery** (9) · +0 · Beneficial · *Scholarship; Counselor*
- **CS** +1 Fame/Infamy and +6 RD next turn; Unrest −2.
- **S** +3 RD next turn.
- **F** +1 RD next turn.
- **CF** RD −2 next turn.

**Drug Den** (10) · +1 · Continuous, Dangerous, Settlement · *Intrigue; Counselor*
Location: largest settlement, a Residential lot.
- **CS** Ended.
- **S** Unrest +1 (continues).
- **F** Unrest +1, Crime +1, Decay +1.
- **CF** Unrest +1d4; Crime and Decay +1/+2 (either way); the lot becomes Rubble and the den moves to another Residential lot.
Resolution: CS (or an infiltration adventure).

**Economic Surge** (11) · +2 · Beneficial, Continuous · *Trade; Treasurer*
- **CS** +2 RD next turn. **S** +1 RD next turn. **F** Surge slows (ends after two consecutive F). **CF** Surge ends.
Resolution: CF or two consecutive F.

**Expansion Demand** (12) · +0 · Continuous, Dangerous · *Exploration; Warden*
Result improved one degree if a hex was Claimed this turn.
- **CS** Pleased.
- **S** Must Claim a Hex next turn or Unrest +1.
- **F** Unrest +1; another +1 if no Claim next turn.
- **CF** Unrest +2.
Resolution: S or CS.

**Festive Invitation** (13) · +0 · Beneficial · *Arts; Ruler*
Requires diplomatic relations (none → no effect). May bring up to 4 RD as gifts (RD −that many next turn).
- **CS** Per gift die: pick a Commodity and roll that die for its amount. DC 11 flat → ally extends a Diplomatic Overture or Visiting Celebrity next turn.
- **S** Per gift die: +1 of one chosen Commodity.
- **F** Gifts not reciprocated.
- **CF** DC 11 flat or the ally cuts ties; Unrest +1.

**Feud** (14) · +0 · Continuous, Dangerous, Settlement · *Politics; Counselor*
Location: two settlements (fewer → no effect).
- **CS** Feud ends; +2 RD next turn.
- **S** Simmers; continues.
- **F** No army recruiting in those settlements; Unrest +1.
- **CF** As F; Unrest +2 and one Ruin +1 (doubled if CF'd last turn too).
Resolution: CS, or after ≥3 turns pay 4 RD of RP.

**Food Shortage** (15) · +1 · Dangerous · *Agriculture; Treasurer*
- **CS** Rationed through.
- **S** Consumption +1 next turn; DC 6 flat or recurs.
- **F** Consumption +1 per settlement next turn; DC 16 flat or recurs.
- **CF** Unrest +2, Strife +1; Consumption +1 per settlement; recurs.

**Food Surplus** (16) · +0 · Beneficial · *Agriculture; Treasurer*
Ends any ongoing Food Shortage.
- **CS** Skip Pay Consumption next turn; +1d6 Food.
- **S** Consumption treated as 2 lower next turn; +1d6 Food.
- **F** Consumption −1 next turn.
- **CF** Spoilage: Unrest +1; one Ruin +1.

### 3.3 G–J

**Good Weather** (17) · +1 · Beneficial, Fortune · *Wilderness; Magister*
- **CS** Unrest −1d6; next turn roll twice (take better) on one Agriculture/Boating/Exploration/Wilderness check.
- **S** Unrest −1d4. **F** Unrest −1. **CF** Nothing.

**Inquisition** (18) · +1 · Continuous, Dangerous · *Folklore; Magister*
- **CS** Choose: pacify (ends; next occurrence modifier +2) or defeat (ends; one Ruin +1).
- **S** Unrest +1.
- **F** Unrest +1d4; two Ruins +1.
- **CF** As F; GM targets a structure → basic Defense check or Rubble and Decay +1.
Resolution: CS, or a quest against its leaders.

**Justice Prevails** (19) · +0 · Beneficial · *Statecraft; Warden*
- **CS** Unrest −1d6 and each Ruin −1; **or** end one of: Bandit Activity, Cult Activity, Drug Den, Inquisition, Sacrifices, Sensational Crime, Squatters, Vandals.
- **S** Unrest −1d4 or two Ruins −1 each.
- **F** If Quell Unrest is not used next turn: Unrest +1d4 at that turn's end.
- **CF** Unrest +1d4, Crime +2, another Ruin +1.

### 3.4 L–N

**Land Rush** (20) · +1 · Dangerous, Hex · *Politics; Viceroy*
Location: unclaimed hex adjacent to the kingdom. Settlers build a Farmland or Work Site (GM choice) there.
- **CS** Hex auto-claimed (+10 XP, Size +1) with its improvement; Unrest −1.
- **S** Pay 4 RD of RP → treat as CS; refuse → treat as F.
- **F** Unrest +1.
- **CF** Unrest +1d4; two Ruins +1.

**Local Disaster** (21) · +0 · Dangerous, Settlement · *Industry; Magister*
- **CS** No damage.
- **S** RD −2 next turn.
- **F** Decay +1; Rubble in 3 lots (players' choice); RD −4 next turn.
- **CF** 1d6 Decay; Rubble in one lot of each of that many blocks; RD −6 next turn.
*Special:* Cemetery in the settlement → halve the RD reductions.

**Monster Activity** (22) · +0 · Continuous, Dangerous, Hex · *Defense; Ruler*
Location: claimed hex outside settlement influence. Roll the Stolen Lands Zone encounter table at kingdom level.
- **CS** Slain: +1d4 Luxuries, +2 RD next turn.
- **S** Driven off; Unrest +1.
- **F** Nearest Farmland/Work Site destroyed; Unrest +1d4, Decay +1.
- **CF** Reaches the nearest settlement: if its borders are not fully protected, one player-chosen structure → Rubble; Unrest +1d4, Decay +2. Otherwise a wall is destroyed (uncheck); Unrest +1, Decay +1.
Resolution: CS, or the PCs slay the monster(s).

**Natural Disaster** (23) · +2 · Dangerous · *Wilderness; Magister*
- **CS** Minimized.
- **S** RD −4 next turn.
- **F** One Farmland/Work Site hex destroyed; Decay +1; Unrest +1d6; RD −6 next turn.
- **CF** 1d6 such hexes destroyed; Decay +1 per hex; Unrest +2d6; one settlement suffers a Local Disaster; RD −8 next turn.

**Nature's Blessing** (24) · +0 · Beneficial · *Arts; Magister*
- **CS** Next turn Craft Luxuries / Create a Masterpiece results improved one degree; Unrest −1d6.
- **S** +1 status to Culture- and Stability-based checks next turn.
- **F** Nothing. **CF** Unrest +1.

**New Subjects** (25) · +0 · Beneficial · *Statecraft; Emissary*
- **CS** +6 RD and +1 Region activity next turn.
- **S** +3 RD next turn.
- **F** Unrest +1; +1 RD next turn.
- **CF** Unrest +1d4; Strife +1.

**Noblesse Oblige** (26) · +0 · Beneficial, Settlement · *Arts; Viceroy*
Location: a settlement with a Mansion or Noble Villa (none → no effect).
- **CS** Free Monument **and** Park in lots of the players' choice.
- **S** Next turn's Civic activity builds a Monument or Park for free with an automatic success.
- **F** Nothing.
- **CF** Unrest +1; DC 11 flat or a Feud next turn.

### 3.5 P–R

**Outstanding Success** (27) · +0 · Beneficial · *Arts; Counselor*
- **CS** +3 RD next turn. **S** +1 RD next turn. **F** Nothing. **CF** Unrest +1, Corruption +1.

**Pilgrimage** (28) · +1 · Beneficial · *Folklore; Magister*
Requires ≥1 Shrine, Temple, or Cathedral.
- **CS** +1d6 Luxuries; Unrest −1d6; one Ruin −1.
- **S** Unrest −1d4.
- **F** Consumption +1d4 next turn.
- **CF** Corruption +1; Consumption +1d4 next turn.

**Plague** (29) · +1 · Continuous, Dangerous, Settlement · *Defense; Ruler*
Location: largest settlement. −2 status on Civic activities in the plagued settlement unless it has a Sewer System.
- **CS** Cured; RD −2 next turn.
- **S** Unrest +1d4; one Ruin +1.
- **F** Unrest +1d6; all Ruins +1.
- **CF** As F; spreads to the nearest unaffected settlement as a separate Plague.
Resolution: CS, or 4 successes of Provide Care (CS counts as 2).
*Special:* no Dump → −4 item on the check; Sewer System → +2 item.

**Political Calm** (30) · −1 · Beneficial · *Politics; Ruler*
- **CS** Unrest −1d6 or one Ruin −1; +2 status to event-resolution checks next turn.
- **S** Unrest −1d4. **F** Unrest −1. **CF** One Ruin +1.

**Public Scandal** (31) · +0 · Dangerous · *Intrigue; Counselor*
Involves an NPC leader (PC only if the GM deems their conduct scandalous; otherwise no event).
- **CS** Quashed.
- **S** Unrest +1.
- **F** Unrest +1d4; Corruption +1.
- **CF** Unrest +1d6; one Ruin +1; immediately New Leadership to replace them (fail → recurs next turn). If the scandalous leader takes any role in the next 1d4 turns → recurs.

**Remarkable Treasure** (32) · +2 · Beneficial, Fortune · *Exploration; Emissary*
- **CS** +1d6 Luxuries; Unrest −1d4; +1 Fame/Infamy next turn; Hire Adventurers next turn rolls twice (better).
- **S** +1d4 Luxuries; Unrest −1d4.
- **F** Unrest −1.
- **CF** Unrest +1 (GM may make the adventurers recurring antagonists).

### 3.6 S–U

**Sacrifices** (33) · +2 · Continuous, Dangerous, Hex · *Exploration; Emissary*
Location: claimed hex within a secret settlement's influence.
- **CS** Ended.
- **S** Base hex located; DC −4 thereafter; Unrest +1.
- **F** Unrest +1d4; one Ruin +1.
- **CF** As F; if located, they relocate (DC back to normal); Unrest +1d6; two Ruins +2.
Resolution: CS (or a tracking adventure).

**Sensational Crime** (34) · +1 · Continuous, Dangerous, Settlement · *Intrigue; Warden*
- **CS** Crime −2; another Ruin −2; if on the first turn → Crime −1 more.
- **S** Unrest +1.
- **F** Unrest +1d4; Crime +1.
- **CF** Unrest +1d6; Crime +2; another Ruin +2.
Resolution: CS (or a manhunt adventure).

**Squatters** (35) · −1 · Continuous, Dangerous, Settlement · *Politics; Viceroy*
Location: highest-Consumption or largest settlement. An empty lot is occupied and unusable until resolved.
- **CS** Ended.
- **S** Unrest +1 (removed).
- **F** Unrest +1d4.
- **CF** As F; DC 6 flat next turn or spreads to another empty lot as a separate Squatters event; Consumption +1 per month until resolved.
Resolution: CS, or build a Residential structure in the occupied lot.
*Special:* Sewer System → +2 item.

### 3.7 U–W

**Undead Uprising** (36) · +0 · Continuous, Dangerous, Settlement · *Folklore; Magister*
Location: settlement with the most Cemeteries (else largest).
- **CS** Defeated.
- **S** Unrest +1.
- **F** Unrest +1d4; one Ruin +1.
- **CF** Unrest +2d4; all Ruins +1; one non-cemetery lot → Rubble.
Resolution: CS (or a hunt for the source).
*Special:* +1 modifier per Graveyard (Cemetery) in the settlement, max +4.

**Unexpected Find** (37) · +0 · Beneficial, Settlement · *Trade; Ruler*
Location: newest settlement.
- **CS** Item donated to the PCs (permanent or 4 consumables, kingdom level); if re-donated: Unrest −2d4.
- **S** Donated to the community; Unrest −1d4.
- **F** Unrest −1.
- **CF** Unrest +1.

**Vandals** (38) · +1 · Continuous, Dangerous, Settlement · *Industry; Warden*
- **CS** No damage (ends).
- **S** Ends; RD −2 next turn.
- **F** RD −4 next turn.
- **CF** One player-chosen structure → Rubble; Unrest +1d4; RD −4 next turn.
Resolution: S or CS.

**Visiting Celebrity** (39) · +1 · Beneficial, Settlement · *Arts; Emissary*
- **CS** Choose two: +4 RD next turn, +1d6 Luxuries, Unrest −1d6.
- **S** Choose one.
- **F** Unrest −1.
- **CF** Unrest +1d4; next Visiting Celebrity modifier +2.

**Wealthy Immigrant** (40) · +2 · Beneficial, Continuous, Settlement · *Industry; Emissary*
Location: capital (permission required; refusal → modifier +1 next time).
- **CS** Free Noble Villa in the capital (else largest settlement with room).
- **S** Free Mansion.
- **F** Still looking.
- **CF** Unrest +1.
Resolution: CS, S, or CF.

### 3.8 Kingmaker Companion Guide events

**Monster Hunt** (41) · +0 · Beneficial · *Wilderness; Warden* — *requires Amiri; after Chapter 4.*
- **CS** Huge trophy displayed: +1 Fame/Infamy next turn; Unrest −1d6.
- **S** Large trophy; Unrest −1d4.
- **F** Unrest −1.
- **CF** Unrest +1d4; one Ruin +1; **Monster Activity** auto-occurs next turn.

**Barbarian Immigrants** (42) · +2 · Beneficial · *Statecraft; Warden* — *requires Amiri; first turn after Chapter 7.*
- **CS** Unrest −1d6; permanent +2 circumstance vs. Bandit Activity, Monster Activity, Undead Uprising.
- **S** Unrest −1d4; bonus +1.
- **F** Unrest −1.
- **CF** Unrest +1d4; one Ruin +1.

**The Local Paper** (43) · +0 · Beneficial · *Industry; Counselor* — *turn after the first Printing House.*
- **CS** Unlocks *Read All About It*; Unrest −1d4; +1 Fame/Infamy next turn.
- **S** Unlocked; Unrest −1.
- **F** Unlocked; Unrest +1.
- **CF** Not launched; Unrest +1d4; Strife +1.

**Special Edition** (44) · +0 · Beneficial · *Arts; Counselor* — *requires Printing House; ≤2× per year.*
- **CS** +2 RD and +1d4 Luxuries next turn. **S** +1 RD. **F** Nothing. **CF** One Ruin +1.

**Goblin Backlash** (45) · −2 · Continuous, Dangerous · *Politics; Ruler* — *Famous kingdom with Nok-Nok in a leadership role; −2 if he is still chaotic evil.*
- **CS** Permanent +1 circumstance to New Leadership, Quell Unrest, Pledge of Fealty.
- **S** Grumbling continues.
- **F** Unrest +1.
- **CF** Unrest +1d4; an **Assassination Attempt** on Nok-Nok follows immediately.
Resolution: CS, or removing Nok-Nok (re-installing him later → recurs at +1 level).

---

## 4. Recurring Modifiers Cheat Sheet (for automation)

| Effect | Events |
| --- | --- |
| RD change next turn | Bandit Activity, Boomtown, Building Demand, Discovery, Economic Surge, Feud, Festive Invitation, Local Disaster, Monster Activity, Natural Disaster, New Subjects, Outstanding Success, Plague, Remarkable Treasure, Special Edition, Vandals, Visiting Celebrity |
| Consumption change | Crop Failure, Food Shortage, Food Surplus, Pilgrimage, Squatters (CF) |
| Farmland / Work Site destroyed | Crop Failure (CF), Monster Activity (F), Natural Disaster (F/CF) |
| Structure → Rubble | Drug Den (CF), Inquisition (CF), Local Disaster (F/CF), Monster Activity (CF), Undead Uprising (CF), Vandals (CF) |
| Free structure built | Noblesse Oblige, Wealthy Immigrant, Land Rush (improvement) |
| Auto hex claimed | Land Rush (CS/paid S) |
| Triggered follow-up event | Abandon Hex (Squatters/Bandits), Festive Invitation, Noblesse Oblige (Feud), Crop Failure/Irrigation (Crop Failure), Irrigation CF (Plague), Food Shortage (recur), Plague CF (new Plague), Public Scandal (recur), Squatters CF (new Squatters), Monster Hunt CF (Monster Activity), Goblin Backlash CF (Assassination Attempt) |
| Settlement-precondition modifiers | Boomtown (no Dump −1 degree), Plague (no Dump −4 item, Sewer +2 item), Squatters (Sewer +2 item), Local Disaster (Cemetery halves RD loss), Undead Uprising (+1/Cemetery), Cult Activity (Sewer −2 item on Intrigue) |
