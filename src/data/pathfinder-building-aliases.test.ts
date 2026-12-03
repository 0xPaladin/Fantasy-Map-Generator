import { describe, expect, it } from "vitest";
import { STRUCTURES_BY_ID } from "./kingmaker-structures";
import {
  BUILDING_ALIAS_GROUPS,
  downtimeAliasesForKingdom,
  downtimeAliasNamesForKingdom,
  kingdomAliasesForDowntime,
  kingdomAliasNamesForDowntime,
  matchesDowntimeBuildingQuery,
  matchesKingdomStructureQuery
} from "./pathfinder-building-aliases";
import { PF_BUILDINGS_CATALOG } from "./pathfinder-downtime";

describe("pathfinder building aliases", () => {
  it("points every alias at a real structure and a real building", () => {
    for (const group of BUILDING_ALIAS_GROUPS) {
      expect(group.kingdomIds.length).toBeGreaterThan(0);
      expect(group.downtimeIds.length).toBeGreaterThan(0);
      for (const id of group.kingdomIds) expect(STRUCTURES_BY_ID[id], `kingdom ${id}`).toBeTruthy();
      for (const id of group.downtimeIds) expect(PF_BUILDINGS_CATALOG[id], `downtime ${id}`).toBeTruthy();
    }
  });

  it("resolves the documented conceptual pairs", () => {
    expect(downtimeAliasesForKingdom("generalStore")).toEqual(["shop"]);
    expect(downtimeAliasesForKingdom("houses")).toEqual(["house"]);
    expect(downtimeAliasesForKingdom("cemetery")).toEqual(["graveyard"]);
    expect(downtimeAliasesForKingdom("alchemyLaboratory")).toEqual(["alchemist"]);
    expect(downtimeAliasesForKingdom("arcanistsTower")).toEqual(["casters_tower"]);
    expect(downtimeAliasesForKingdom("illicitMarket")).toEqual(["black_market"]);
    expect(downtimeAliasesForKingdom("keep")).toEqual(["fort"]);
    expect(downtimeAliasesForKingdom("tavernDive")).toContain("tavern");
    expect(downtimeAliasesForKingdom("tavernWorldClass")).toContain("tavern");

    expect(kingdomAliasesForDowntime("shop")).toEqual(["generalStore"]);
    expect(kingdomAliasesForDowntime("tavern")).toEqual(
      expect.arrayContaining(["tavernDive", "tavernPopular", "tavernLuxury", "tavernWorldClass"])
    );
  });

  it("returns the counterpart names for display", () => {
    expect(downtimeAliasNamesForKingdom("generalStore")).toEqual(["Shop"]);
    expect(kingdomAliasNamesForDowntime("house")).toEqual(["Houses"]);
    expect(downtimeAliasNamesForKingdom("arena")).toEqual([]);
    expect(kingdomAliasNamesForDowntime("academy")).toEqual([]);
  });

  it("searches both sides by their own or the counterpart name", () => {
    expect(matchesKingdomStructureQuery("generalStore", "shop")).toBe(true);
    expect(matchesKingdomStructureQuery("generalStore", "general store")).toBe(true);
    expect(matchesKingdomStructureQuery("generalStore", "house")).toBe(false);
    expect(matchesDowntimeBuildingQuery("shop", "general store")).toBe(true);
    expect(matchesDowntimeBuildingQuery("tavern", "tavern, luxury")).toBe(true);
    expect(matchesDowntimeBuildingQuery("tavern", "keep")).toBe(false);
    expect(matchesKingdomStructureQuery("generalStore", "  ")).toBe(true);
  });
});
