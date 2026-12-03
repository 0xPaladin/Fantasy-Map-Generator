# Pathfinder downtime

Settlement-level Pathfinder 1e downtime data for a burg: local organizations built from teams, and buildings built from rooms. The full design is in [pathfinder-burg-organizations.md](../plans/pathfinder-burg-organizations.md); the user guide is [Burg organizations and buildings](../wiki/Burg-organizations.md).

## Catalogs

All reference data lives in `src/data/pathfinder-downtime.ts`:

- `PF_CAPITAL_COSTS` - purchase and earned cost of one point of `gp`, `goods`, `influence`, `labor` and `magic`
- `PF_TEAMS_CATALOG` - the 22 standard teams, keyed by id
- `PF_ORGANIZATIONS_CATALOG` - the 14 standard organizations, keyed by id; each organization's create cost equals the sum of its team recipe
- `PF_ROOMS_CATALOG` - the 77 standard rooms plus the Furnishings and Fortification augmentations
- `PF_BUILDINGS_CATALOG` - the 59 standard buildings, keyed by id; `referenceCost` equals the sum of the component rooms and their augmentations

`getPfTeam`, `getPfOrganization`, `getPfRoom` and `getPfBuilding` look an entry up by id.

Every create cost follows `gp = 20 * goods + 30 * influence + 20 * labor + 100 * magic`. The source summary lists Labyrinth at 370 gp, but its 15 Goods and 15 Labor total 600 gp; the catalog uses 600 gp, which also balances Noble Villa and Palace against their reference costs.

## Types

`src/types/pathfinder-downtime.ts` defines both layers:

- Catalog shapes: `PfTeamDef`, `PfOrganizationDef`, `PfRoomDef`, `PfBuildingDef`, `DowntimeCapitalCost`
- Burg state shapes: `BurgOrganization`, `BurgTeamInstance`, `BurgBuilding`, `BurgRoomInstance`, `BurgDowntimeState`, `DowntimeCapitalPool`

`Burg.downtime` stores the state in `pack.burgs`, so it serializes with the rest of the map. A burg with no organizations, buildings or saved capital drops the field.

## Model

`BurgDowntime` in `src/model/political/burg-downtime.ts` owns the state and the Pathfinder math. It never touches the DOM.

- Organizations: `addOrganization`, `updateOrganization`, `removeOrganization`. Adding from a catalog template expands its team recipe. `createBuildingTemplateId` also constructs and links an HQ.
- Teams: `addTeam`, `upgradeTeam`, `setTeamCapital`, `setTeamOutput` (a capital or `"private"`), `removeTeam`.
- Buildings: `addBuilding`, `updateBuilding`, `removeBuilding`. A building template expands its room recipe and keeps Furnishings/Fortification flags.
- Rooms: `addRoom`, `upgradeRoom`, `setRoomCapital`, `setRoomOutput` (a capital or `"private"`), `setRoomPrivate`, `toggleRoomAugmentation`, `removeRoom`.
- Upgrades return `DowntimeUpgradeDelta`: the non-negative change in each capital type and in days.
- Removing with `{ sell: true }` credits half the create cost to `burg.downtime.capital` when a capital pool is tracked.

## Synergy

`calculateOrganizationBreakdown(burg, organizationId)` and `calculateBurgBreakdown(burg)` return contributions plus modifiers and Take-10 totals per capital type.

- A team keeps its full earnings bonus when its organization links any building in the burg. Without one, the bonus is halved and rounded down.
- A private organization contributes nothing from its teams or its share of linked buildings. A private building contributes no room earnings. A private team or room is left out of every income calculation.
- A room uses the capital selected on its instance, restricted to the room's valid earnings types. Furnishings add 5.
- A broken building or room halves the affected room bonus, rounded down.
- Bell Tower, Courtyard and Storefront earn the building's primary capital type. They contribute only when another room already generates capital; a valid `targetCapital` overrides the primary type.
- `calculateBurgBreakdown` counts every building once, so a building shared by several organizations is not double counted. Organization breakdowns still show their own linked buildings.

## Managers

`PF_MANAGERS_CATALOG` holds the 11 standard managers. An organization or building can carry any number of `BurgManagerAssignment` entries: instance id, manager id, optional custom name, optional wage override, and an active flag. Inactive managers cost nothing and protect nothing. All manager assignment happens in the organization tab; building cards do not expose manager controls.

A breakdown adds `dailyManagerWageGp`, `netTake10GpPerDay` and `attritionStatus`. An organization pays its own active managers plus active managers on its linked buildings, each building counted once. An active manager marks the target protected: capital decay is 14 days instead of 7, and the 30-day Leadership check is avoided. Economy sync writes the **net** gp a day, which can be negative.

## Mobile buildings

Ships and caravans are ordinary `BurgBuilding` entries with an optional `vehicle` descriptor: `kind`, `status` (`docked`, `traveling`, `away`) and an optional `currentBurgId`. Catalog templates carry `vehicleKind`, so `addBuilding` starts a ship or caravan as docked, and vehicle templates use the Cargo room instead of Storage. The building stays in its home burg's downtime list, keeping its rooms, managers, organization links, income and economy sync. Status is metadata for now; it does not change earnings or wages.

## Earnings

For `gp`, Take 10 is `(10 + modifier) / 10` gp a day. For the other capitals, points are `floor((10 + modifier) / 10)` when the check reaches 20, and their earned cost is paid per point. `resolveCheck(capitalType, modifier, roll)` resolves a given d20; `rollCapitalChecks(breakdown)` rolls one for each capital type.

## Editor

`BurgOrganizationsEditor` is a lazy controller opened from the Burg Editor's Organizations row. The row shows a live summary of organizations, teams, buildings and gp a day. The dialog has three tabs:

- **Organizations & Teams**: create from the 14 templates or from scratch; rename, link one HQ building from the top bar, toggle Private; edit each team's output (including Private), upgrade it, and remove or sell the organization. Cards are collapsible. The top bar shows the name and Parent select inline on the left, the type and people pill in the center, and actions on the right. A notes textarea sits below it. The next line is Private | HQ (with an output-halved pill) | Cost. The body has a **Managers** table below the teams with one row per assignment and an Add Manager footer, a **Treasury** row with number inputs for all five resources, then an **Income** table: a Teams row and one row per linked building, with earnings by capital type, Take-10 income including non-gp capital points, manager wages and the net total.
- **Buildings & Rooms**: construct from the 59 structures or 6 vehicle templates or from scratch, optionally linked to an organization; rename, toggle Private/Broken pills; edit each room's output (including Private), its capacity, Furnishings/Fortification/Broken pills, upgrade it, and remove or sell the building. Vehicle cards add a Ship/Caravan badge and a Docked/Traveling/Away status select. Building cards are collapsible too.

The dialog scopes its styles under `#burgOrganizationsDialog`, uses delegated listeners and refreshes the Burg Editor summary after each mutation. Its panel scrolls vertically when the content is taller than the viewport. Closing destroys its markup and clears the burg reference. The model is exposed as `FMG.BurgDowntime` for console and assistant scripts.

## Economy sync

`syncEconomyAdjustments(burgId)` writes one `Downtime: <Organization>` line per synced, non-private organization into `burg.simAdjustments`. The value is the organization's Take-10 gp a day, rounded to cents. It preserves the user's `burg.adjustments` and every other sim line.

Each downtime mutation refreshes those lines: renaming an organization renames its line, changing teams or rooms updates its value, and turning syncing off or removing the organization drops it. If a line changes, `pack.history.living.economyDirty` is set so the next economy run picks it up. The Burg Economy overview already lists `simAdjustments`, so downtime income appears there beside public works and troubles.

## Persistence

`Burg.downtime` lives in `pack.burgs`, so map record 17 saves it with the rest of the burgs and `load.ts` restores it unchanged. Locked burgs keep their whole object through `Burgs.regenerate()`, downtime included. Unit tests cover the JSON round-trip and the regeneration case.