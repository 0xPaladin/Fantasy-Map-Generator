import { describe, expect, it } from "vitest";
import type { DowntimeCapitalCost, DowntimeCapitalType } from "@/types/pathfinder-downtime";
import {
  getPfBuilding,
  getPfManager,
  getPfOrganization,
  getPfRoom,
  getPfTeam,
  PF_BUILDINGS_CATALOG,
  PF_CAPITAL_COSTS,
  PF_MANAGERS_CATALOG,
  PF_ORGANIZATIONS_CATALOG,
  PF_ROOMS_CATALOG,
  PF_TEAMS_CATALOG
} from "./pathfinder-downtime";

const CAPITAL_KEYS: readonly DowntimeCapitalType[] = ["gp", "goods", "influence", "labor", "magic"];
const TEAMS = Object.values(PF_TEAMS_CATALOG);
const ORGANIZATIONS = Object.values(PF_ORGANIZATIONS_CATALOG);
const ROOMS = Object.values(PF_ROOMS_CATALOG);
const BUILDINGS = Object.values(PF_BUILDINGS_CATALOG);
const MANAGERS = Object.values(PF_MANAGERS_CATALOG);

function zeroCost(): DowntimeCapitalCost {
  return { goods: 0, influence: 0, labor: 0, magic: 0, gp: 0 };
}

function addCost(target: DowntimeCapitalCost, cost: DowntimeCapitalCost, multiplier = 1): void {
  for (const key of CAPITAL_KEYS) target[key] += cost[key] * multiplier;
}

function expectCapitalFormula(cost: DowntimeCapitalCost, label: string): void {
  expect(cost.gp, `${label} gp equals 20 goods + 30 influence + 20 labor + 100 magic`).toBe(
    20 * cost.goods + 30 * cost.influence + 20 * cost.labor + 100 * cost.magic
  );
}

function expectUniqueIds(items: readonly { id: string }[], label: string): void {
  const ids = items.map(item => item.id);
  expect(new Set(ids).size, `${label} ids are unique`).toBe(ids.length);
  expect(
    ids.every(id => id.length > 0),
    `${label} ids are non-empty`
  ).toBe(true);
}

describe("Pathfinder downtime catalogs", () => {
  it("ports the full reference catalog", () => {
    expect(TEAMS).toHaveLength(22);
    expect(ORGANIZATIONS).toHaveLength(14);
    expect(ROOMS).toHaveLength(80);
    expect(ROOMS.filter(room => room.augmentation)).toHaveLength(2);
    expect(BUILDINGS).toHaveLength(65);
    expect(BUILDINGS.filter(building => !building.vehicleKind)).toHaveLength(59);
    expect(BUILDINGS.filter(building => building.vehicleKind === "ship")).toHaveLength(3);
    expect(BUILDINGS.filter(building => building.vehicleKind === "caravan")).toHaveLength(3);
    expect(MANAGERS).toHaveLength(11);
    expectUniqueIds(TEAMS, "team");
    expectUniqueIds(ORGANIZATIONS, "organization");
    expectUniqueIds(ROOMS, "room");
    expectUniqueIds(BUILDINGS, "building");
    expectUniqueIds(MANAGERS, "manager");
  });

  it("exposes lookups for every catalog", () => {
    for (const team of TEAMS) expect(getPfTeam(team.id)).toBe(team);
    for (const organization of ORGANIZATIONS) expect(getPfOrganization(organization.id)).toBe(organization);
    for (const room of ROOMS) expect(getPfRoom(room.id)).toBe(room);
    for (const building of BUILDINGS) expect(getPfBuilding(building.id)).toBe(building);
    for (const manager of MANAGERS) expect(getPfManager(manager.id)).toBe(manager);
    expect(getPfManager("missing")).toBeUndefined();
    expect(getPfTeam("missing")).toBeUndefined();
    expect(getPfRoom("missing")).toBeUndefined();
    expect(getPfBuilding("missing")).toBeUndefined();
    expect(getPfOrganization("missing")).toBeUndefined();
  });

  it("uses the reference capital purchase and earned costs", () => {
    expect(PF_CAPITAL_COSTS.gp).toEqual({ purchase: 1, earned: 0 });
    expect(PF_CAPITAL_COSTS.goods).toEqual({ purchase: 20, earned: 10 });
    expect(PF_CAPITAL_COSTS.influence).toEqual({ purchase: 30, earned: 15 });
    expect(PF_CAPITAL_COSTS.labor).toEqual({ purchase: 20, earned: 10 });
    expect(PF_CAPITAL_COSTS.magic).toEqual({ purchase: 100, earned: 50 });
  });

  it("keeps every create cost on the Pathfinder gp formula", () => {
    for (const team of TEAMS) expectCapitalFormula(team.createCost, `team ${team.id}`);
    for (const organization of ORGANIZATIONS)
      expectCapitalFormula(organization.createCost, `organization ${organization.id}`);
    for (const room of ROOMS) expectCapitalFormula(room.createCost, `room ${room.id}`);
    for (const building of BUILDINGS) expectCapitalFormula(building.referenceCost, `building ${building.id}`);
  });

  it("keeps team earnings and level ranges coherent", () => {
    for (const team of TEAMS) {
      expect(team.earningsTypes.length, `${team.id} earns at least one capital`).toBeGreaterThan(0);
      expect(new Set(team.earningsTypes).size, `${team.id} earnings types are unique`).toBe(team.earningsTypes.length);
      expect(
        team.earningsTypes.every(type => CAPITAL_KEYS.includes(type)),
        `${team.id} earnings types`
      ).toBe(true);
      expect(team.earningsBonus).toBeGreaterThan(0);
      expect(team.timeDays).toBeGreaterThanOrEqual(0);
      expect(team.sizePeople).toBeGreaterThan(0);
      expect(team.maxLevel ?? team.minLevel).toBeGreaterThanOrEqual(team.minLevel);
    }
  });

  it("keeps room earnings and size ranges coherent", () => {
    for (const room of ROOMS) {
      expect(new Set(room.earningsTypes).size, `${room.id} earnings types are unique`).toBe(room.earningsTypes.length);
      expect(
        room.earningsTypes.every(type => CAPITAL_KEYS.includes(type)),
        `${room.id} earnings types`
      ).toBe(true);
      if (!room.augmentation) {
        expect(room.earningsBonus > 0, `${room.id} bonus has a type`).toBe(room.earningsTypes.length > 0);
        expect(room.sizeMin, `${room.id} size min`).toBeDefined();
        expect(room.sizeMax, `${room.id} size max`).toBeGreaterThanOrEqual(room.sizeMin!);
      }
    }
  });

  it("resolves every upgrade link in both directions", () => {
    for (const team of TEAMS) {
      for (const source of team.upgradesFrom) {
        expect(PF_TEAMS_CATALOG[source], `${team.id} upgrades from ${source}`).toBeDefined();
        expect(PF_TEAMS_CATALOG[source].upgradesTo, `${source} upgrades to ${team.id}`).toContain(team.id);
      }
      for (const target of team.upgradesTo) {
        expect(PF_TEAMS_CATALOG[target], `${team.id} upgrades to ${target}`).toBeDefined();
        expect(PF_TEAMS_CATALOG[target].upgradesFrom, `${target} upgrades from ${team.id}`).toContain(team.id);
      }
    }

    for (const room of ROOMS) {
      for (const source of room.upgradesFrom) {
        expect(PF_ROOMS_CATALOG[source], `${room.id} upgrades from ${source}`).toBeDefined();
        expect(PF_ROOMS_CATALOG[source].upgradesTo, `${source} upgrades to ${room.id}`).toContain(room.id);
      }
      for (const target of room.upgradesTo) {
        expect(PF_ROOMS_CATALOG[target], `${room.id} upgrades to ${target}`).toBeDefined();
        expect(PF_ROOMS_CATALOG[target].upgradesFrom, `${target} upgrades from ${room.id}`).toContain(room.id);
      }
    }
  });

  it("resolves every organization team and recommended building", () => {
    for (const organization of ORGANIZATIONS) {
      expect(organization.teams.length, `${organization.id} has teams`).toBeGreaterThan(0);
      for (const recipe of organization.teams) {
        expect(PF_TEAMS_CATALOG[recipe.teamId], `${organization.id} team ${recipe.teamId}`).toBeDefined();
        expect(recipe.count).toBeGreaterThan(0);
      }
      for (const buildingId of organization.recommendedBuildingIds) {
        expect(PF_BUILDINGS_CATALOG[buildingId], `${organization.id} building ${buildingId}`).toBeDefined();
      }
    }
  });

  it("matches every organization cost to its constituent team costs", () => {
    for (const organization of ORGANIZATIONS) {
      const total = zeroCost();
      for (const recipe of organization.teams) addCost(total, PF_TEAMS_CATALOG[recipe.teamId].createCost, recipe.count);
      expect(total, organization.id).toEqual(organization.createCost);
    }
  });

  it("matches every building cost to its constituent room costs", () => {
    for (const building of BUILDINGS) {
      const total = zeroCost();
      for (const recipe of building.rooms) {
        const room = PF_ROOMS_CATALOG[recipe.roomId];
        expect(room, `${building.id} room ${recipe.roomId}`).toBeDefined();
        expect(room.augmentation, `${building.id} recipe ${recipe.roomId} is a room`).not.toBe(true);
        addCost(total, room.createCost, recipe.count);
        if (recipe.furnished) addCost(total, PF_ROOMS_CATALOG.furnishings.createCost, recipe.count);
        if (recipe.fortified) addCost(total, PF_ROOMS_CATALOG.fortification.createCost, recipe.count);
      }
      expect(total, building.id).toEqual(building.referenceCost);
    }
  });

  it("marks ship and caravan templates as vehicles", () => {
    expect(PF_BUILDINGS_CATALOG.river_barge.vehicleKind).toBe("ship");
    expect(PF_BUILDINGS_CATALOG.sailing_ship.vehicleKind).toBe("ship");
    expect(PF_BUILDINGS_CATALOG.warship.vehicleKind).toBe("ship");
    expect(PF_BUILDINGS_CATALOG.wagon.vehicleKind).toBe("caravan");
    expect(PF_BUILDINGS_CATALOG.caravan.vehicleKind).toBe("caravan");
    expect(PF_BUILDINGS_CATALOG.coach.vehicleKind).toBe("caravan");
    expect(PF_BUILDINGS_CATALOG.tavern.vehicleKind).toBeUndefined();
  });

  it("keeps manager wages, skills and recommendations coherent", () => {
    for (const manager of MANAGERS) {
      expect(manager.wageGp, `${manager.id} wage`).toBeGreaterThan(0);
      expect(manager.skills.length, `${manager.id} skills`).toBeGreaterThan(0);
      for (const buildingId of manager.recommendedBuildingIds) {
        expect(PF_BUILDINGS_CATALOG[buildingId], `${manager.id} building ${buildingId}`).toBeDefined();
      }
      for (const organizationId of manager.recommendedOrgIds) {
        expect(PF_ORGANIZATIONS_CATALOG[organizationId], `${manager.id} org ${organizationId}`).toBeDefined();
      }
    }
  });

  it("records room capacity where the room states one", () => {
    expect(PF_ROOMS_CATALOG.alchemy_lab.capacity).toBe("3 users");
    expect(PF_ROOMS_CATALOG.bunks.capacity).toBe("10 people");
    expect(PF_ROOMS_CATALOG.cell.capacity).toBe("1–4 captives");
    expect(PF_ROOMS_CATALOG.cargo.capacity).toBeUndefined();
    expect(PF_ROOMS_CATALOG.bar.capacity).toBeUndefined();
  });

  it("adds a Cargo room for vehicles", () => {
    expect(PF_ROOMS_CATALOG.cargo).toMatchObject({
      name: "Cargo",
      earningsTypes: ["gp", "goods", "influence"],
      earningsBonus: 10,
      createCost: { goods: 8, influence: 2, labor: 8, magic: 0, gp: 380 }
    });
    for (const id of ["river_barge", "sailing_ship", "warship", "wagon", "caravan", "coach"]) {
      const rooms = PF_BUILDINGS_CATALOG[id].rooms;
      expect(
        rooms.some(room => room.roomId === "cargo"),
        `${id} has cargo`
      ).toBe(true);
      expect(
        rooms.some(room => room.roomId === "storage"),
        `${id} has no storage`
      ).toBe(false);
    }
  });

  it("keeps the source quirks documented rather than silent", () => {
    // The source table lists Labyrinth at 370 gp, but 15 Goods + 15 Labor is 600 gp.
    expect(PF_ROOMS_CATALOG.labyrinth.createCost).toEqual({ goods: 15, influence: 0, labor: 15, magic: 0, gp: 600 });
    expect(PF_BUILDINGS_CATALOG.noble_villa.referenceCost.gp).toBe(8920);
    expect(PF_BUILDINGS_CATALOG.palace.referenceCost.gp).toBe(19640);
  });
});
