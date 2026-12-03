# Burg organizations and buildings

A burg can host **Pathfinder 1e downtime** organizations and buildings. This is separate from the map-wide [Factions](Factions.md): it is a local layer for a thieves' guild, a tavern with backroom crews, an artisans' guild, a cabal in a caster's tower, or a mercenary company in a barracks. For the Pathfinder 2e kingdom layer on top of states, see [Pathfinder kingdoms and organizations](Pathfinder.md). Content is free-form: add as many organizations, teams, buildings and rooms as the story needs; Pathfinder costs are reference values.

Open it from the **Burg Editor**: the **Organizations** row shows a live summary and a **Manage** button. The dialog has three tabs.

The data is saved with the map. Locked burgs keep their organizations and buildings when burgs are regenerated; removing a burg removes its downtime content.

## Organizations and teams

Create an organization from one of the 14 standard templates, or a custom organization. A template fills in its teams:

| Organization | Teams | Recommended headquarters |
| :--- | :--- | :--- |
| Artisans' Guild | 1 bureaucrats, 2 craftspeople, 2 laborers | Guildhall, Exotic Artisan, Smithy, Tannery |
| Bounty Hunters | 1 archers, 1 bureaucrats, 1 driver | Jail, Barracks, Watchtower |
| Brute Squad | 1 robbers, 2 soldiers | Tavern, Black Market, Barracks |
| Cabal | 4 apprentices, 1 mage, 1 sage | Caster's Tower, Magical Academy, Library |
| Caravan Crew | 2 drivers, 1 guards, 1 laborers | Stable, Inn, Trade Shop |
| Cult | 4 acolytes, 2 guards, 1 priest | Shrine, Temple, Monastery, Cathedral |
| Entourage | 1 bureaucrats, 1 driver, 2 lackeys | Mansion, Noble Villa, Palace |
| Fight Club | 1 driver, 1 guards, 1 laborers, 1 lackeys, 1 scofflaws | Arena, Tavern, Dance Hall |
| Hunting Party | 1 archers, 1 laborers, 1 lackeys | Stable, Inn, House |
| Mercenary Company | 1 elite archers, 2 elite soldiers, 1 priest | Barracks, Fort, Garrison |
| Ship Crew | 1 laborers, 1 sailors | Pier, Waterfront |
| Theater Company | 5 apprentices, 1 bureaucrats, 1 craftspeople, 1 laborers | Theater, Dance Hall, Bardic College |
| Thieves' Guild | 2 cutpurses, 1 robbers, 1 scofflaws, 1 soldiers | Guildhall, Black Market, Tavern |
| Vagabonds | 1 acolyte, 1 apprentice, 1 cutpurses, 2 drivers, 1 guards, 1 laborers, 1 scofflaws | Tavern, Inn, Tenement |

The quick-create bar adds the organization and its template teams. Link a headquarters building from the organization card after it is created.

Each organization card lets you:

- rename it;
- write a free-text **Notes** field;
- choose a **Parent** organization from any burg, listed as `{organization} - {burg}`, or None;
- link one **HQ building** from the Private / HQ / Cost line, or leave it as None;
- mark it **Private**, which stops its teams and linked buildings contributing to its income;
- remove it, or sell it for half its create cost when a capital pool is tracked;
- set its own **Treasury** for gp, Goods, Influence, Labor and Magic;
- add teams, choose each team's capital output or **Private**, upgrade it along its Pathfinder upgrade path, or remove it;
- hire managers from the Managers table below the teams.

### Building synergy

A team's listed earnings assume it works from a building owned by the organization:

- **With at least one linked HQ building**, every team keeps its full earnings.
- **Without a linked building**, each team's bonus is halved and rounded down.

Rooms keep their own earnings and stack with the teams. A Tavern's bar and common room add their bonuses alongside a crew of scofflaws, for example.

### Managers

Below the teams table is a **Managers** table. Its first row manages the organization itself; each linked building gets a row too. All manager assignment, wages and active toggles live here, on the organization tab.

| Manager | Wage | Typical role |
| :--- | :---: | :--- |
| Abbot | 4 gp/day | Temple, cathedral, monastery or cult |
| Captain | 5 gp/day | Pier, waterfront or ship crew |
| Doctor | 5 gp/day | Hospital, alchemist or herbalist |
| Guildmaster (Artisans' Guild) | 3 gp/day | Artisans' guild, guildhall, smithy or workshop |
| Guildmaster (Thieves' Guild) | 5 gp/day | Thieves' guild, guildhall or black market |
| Headmaster | 3 gp/day | Academy, college, school, university or cabal |
| Innkeeper | 2 gp/day | Inn, tavern or dance hall |
| Lieutenant | 4 gp/day | Mercenary company, brute squad, barracks, fort or garrison |
| Smuggler | 3 gp/day | Black market, caravan crew or smuggling ring |
| Steward | 2 gp/day | Castle, mansion, noble villa, palace or entourage |
| Underboss | 2 gp/day | Brute squad, fight club or thieves' guild |

Use the **Add Manager** footer to add as many managers as you need to the organization or any linked building. Each row lets you change the manager, set a custom name and a wage different from the standard one, use the **Active** pill to hire or suspend them, or remove them. An active manager:

- costs their daily wage, deducted from the organization's net Take 10 income, and every active manager's wage is added;
- protects the organization or building from Business Attrition;
- delays Capital Attrition from 7 days to 14 days and avoids the 30-day Leadership check.

An inactive manager costs nothing and protects nothing. The Income table adds a **Manager wages** row and a **Net Take 10** total whenever a manager is assigned.

## Buildings and rooms

Create a building from one of the 59 standard structures, one of the 6 vehicle templates, or a custom building. A template fills in its rooms, including Furnishings and Fortification where the standard building has them. You can also link the new building to an organization right away.

Each building card lets you:

- rename it;
- toggle **Broken** to halve every room's earnings, or **Private** to zero them;
- remove it, or sell it for half its create cost when a capital pool is tracked;
- add rooms, choose each room's capital output or **Private**, toggle **Furnishings**, **Fortification** or **Broken** pills, upgrade it along its Pathfinder upgrade path, or remove it.

The PF1e names are aliased to the PF2e Kingmaker structures used by [Pathfinder kingdoms](Pathfinder.md): the **Search buildings** box accepts either name (for example Shop ↔ General Store), and an aliased building shows its kingdom counterpart. A kingdom settlement structure can also be linked to one building here. The link is optional and keeps both records independent; the building card shows the linked **Kingdom structure**, and removing or selling the building clears that link.

### Ships and caravans

Six templates are mobile buildings:

- **Ships**: River Barge, Sailing Ship, Warship.
- **Caravans**: Wagon, Caravan, Coach.

A vehicle uses the same room, manager and income rules as a building. Its card shows a Ship/Caravan badge and a status select: **Docked**, **Traveling** or **Away**. The vehicle stays in its home burg's buildings list, and for now the status is descriptive: it does not change earnings, wages or economy sync.

### Room rules

- **Furnishings** adds `+5` to that room's check.
- **Fortification** is a defensive improvement and does not add earnings.
- **Broken** halves the room's bonus, rounded down. A broken building halves all its rooms.
- **Bell Tower**, **Courtyard** and **Storefront** earn the building's main capital type. They only contribute when another room already generates capital.
- Context-dependent rooms use the room's selected output when that output is already active in the building; otherwise they follow the building's strongest active output.
- A room with no earnings, such as an Armory, Cell or Office, contributes nothing.

## Capital and income

The system tracks the five Pathfinder capital types: **gp**, **Goods**, **Influence**, **Labor** and **Magic**.

| Capital | Create cost | Earned cost |
| :--- | :--- | :--- |
| gp | 1 gp | — |
| Goods | 20 gp | 10 gp |
| Influence | 30 gp | 15 gp |
| Labor | 20 gp | 10 gp |
| Magic | 100 gp | 50 gp |

Each organization card has a **Treasury** row with a number input for each of the five resources. Below it is an **Income** table: its first row is **Teams**, followed by one row for every linked building. Columns are **Source**, **Earnings** (each capital type with its effective bonus) and **Take 10 (day)**, which lists gp plus any Goods, Influence, Labor or Magic points earned.

**Take 10** earns `(10 + modifier) / 10` gp a day. For the other capitals, each point is earned at `floor((10 + modifier) / 10)` when the check reaches 20, and its earned cost is paid per point. A modifier below 10 earns no capital points. Private teams and rooms are left out of these totals.

Each room also shows its **Capacity** when the Pathfinder room states one, such as `3 users`, `10 people` or `1–4 captives`.

The create costs are Pathfinder reference values. The dialog uses them for the 50% sale credit; it does not charge them from a burg treasury.

## Building a settlement

A simple workflow:

1. Open the burg's **Organizations** row and create a Thieves' Guild with a Guildhall headquarters.
2. Add or upgrade teams to fit the story. The full bonuses apply because the guild has a building.
3. Create a Tavern as a second building, link a few scofflaws, and watch the room and team earnings stack.
4. Review the **Income** table on each organization card to see team and building earnings side by side.

## FATE character sheets (optional rule system)

Both **Burg Organizations** and the **States / Kingdom Sheet** support an optional **FATE** ruleset alongside Pathfinder. Click the colored rule-system pill (`Pathfinder ▾` or `FATE ▾`) in the top-right corner of either dialog to switch the map's active ruleset (`options.map.ruleSystem`).

Switching rule systems never deletes existing data: Pathfinder sheets (`burg.downtime` and `state.kingdom`) and FATE sheets (`burg.fate` and `state.fateKingdom`) are stored separately.

In **FATE** mode, each Burg Organization card and each State/Kingdom card provides:

- **Name** (and cross-burg **Parent** selector for Burg Organizations);
- **Aspects**: free-text aspect lines;
- **Skills**: ranked tiers (`+1` Average through `+8` Legendary) with skill chips;
- **Feats**: named stunts typed as `bonus`, `swap`, or `exception` with effect text;
- **Stress**: customizable numbered boxes with click-to-mark filled state;
- **Consequences**: free-text consequence slots;
- **Description**: free-text notes.