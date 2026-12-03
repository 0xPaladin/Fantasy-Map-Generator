// Conceptual equivalents between PF2e Kingmaker structures and PF1e downtime buildings.
// The catalogs stay separate: this only aligns names for search and display.

import { STRUCTURES_BY_ID } from "./kingmaker-structures";
import { PF_BUILDINGS_CATALOG } from "./pathfinder-downtime";

export interface BuildingAliasGroup {
  kingdomIds: readonly string[];
  downtimeIds: readonly string[];
}

export const BUILDING_ALIAS_GROUPS: readonly BuildingAliasGroup[] = [
  { kingdomIds: ["alchemyLaboratory"], downtimeIds: ["alchemist"] },
  { kingdomIds: ["arcanistsTower"], downtimeIds: ["casters_tower"] },
  { kingdomIds: ["cemetery"], downtimeIds: ["graveyard"] },
  { kingdomIds: ["generalStore"], downtimeIds: ["shop"] },
  { kingdomIds: ["houses"], downtimeIds: ["house"] },
  { kingdomIds: ["illicitMarket"], downtimeIds: ["black_market"] },
  { kingdomIds: ["keep"], downtimeIds: ["fort"] },
  { kingdomIds: ["festivalHall", "operaHouse"], downtimeIds: ["dance_hall"] },
  { kingdomIds: ["tavernDive", "tavernPopular", "tavernLuxury", "tavernWorldClass"], downtimeIds: ["tavern"] }
];

const downtimeByKingdom = new Map<string, readonly string[]>();
const kingdomByDowntime = new Map<string, readonly string[]>();

for (const group of BUILDING_ALIAS_GROUPS) {
  for (const kingdomId of group.kingdomIds) {
    downtimeByKingdom.set(kingdomId, [...(downtimeByKingdom.get(kingdomId) ?? []), ...group.downtimeIds]);
  }
  for (const downtimeId of group.downtimeIds) {
    kingdomByDowntime.set(downtimeId, [...(kingdomByDowntime.get(downtimeId) ?? []), ...group.kingdomIds]);
  }
}

/** PF1e building ids that describe the same concept as a PF2e structure */
export function downtimeAliasesForKingdom(kingdomId: string): readonly string[] {
  return downtimeByKingdom.get(kingdomId) ?? [];
}

/** PF2e structure ids that describe the same concept as a PF1e building */
export function kingdomAliasesForDowntime(downtimeId: string): readonly string[] {
  return kingdomByDowntime.get(downtimeId) ?? [];
}

export function downtimeAliasNamesForKingdom(kingdomId: string): string[] {
  return downtimeAliasesForKingdom(kingdomId)
    .map(id => PF_BUILDINGS_CATALOG[id]?.name)
    .filter((name): name is string => Boolean(name));
}

export function kingdomAliasNamesForDowntime(downtimeId: string): string[] {
  return kingdomAliasesForDowntime(downtimeId)
    .map(id => STRUCTURES_BY_ID[id]?.name)
    .filter((name): name is string => Boolean(name));
}

function matches(query: string, id: string, name: string | undefined, aliases: readonly string[]): boolean {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const names = [id, name ?? "", ...aliases].map(value => value.toLowerCase());
  return names.some(value => value.includes(text));
}

/** Search a PF2e structure by its own name or its PF1e counterpart's name */
export function matchesKingdomStructureQuery(kingdomId: string, query: string): boolean {
  return matches(query, kingdomId, STRUCTURES_BY_ID[kingdomId]?.name, downtimeAliasNamesForKingdom(kingdomId));
}

/** Search a PF1e building by its own name or its PF2e counterpart's name */
export function matchesDowntimeBuildingQuery(downtimeId: string, query: string): boolean {
  return matches(query, downtimeId, PF_BUILDINGS_CATALOG[downtimeId]?.name, kingdomAliasNamesForDowntime(downtimeId));
}
