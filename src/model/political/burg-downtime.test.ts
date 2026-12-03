import { beforeEach, describe, expect, it } from "vitest";
import { BurgDowntime } from "./burg-downtime";
import type { Burg } from "./burgs-generator";

function makeBurg(i: number): Burg {
  return { i, cell: i, x: 0, y: 0 };
}

let burg: Burg;

beforeEach(() => {
  burg = makeBurg(1);
  (globalThis as Record<string, unknown>).pack = { burgs: [makeBurg(0), burg] };
});

function downtime() {
  return burg.downtime!;
}

describe("BurgDowntime organizations and teams", () => {
  it("halves team earnings without a building (Worked Example 1)", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const breakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);

    expect(organization.teams).toHaveLength(5);
    expect(breakdown.hasBuilding).toBe(false);
    expect(breakdown.modifiers.gp).toBe(7); // 2 cutpurses + robbers + scofflaws + soldiers, all halved
    expect(breakdown.take10GpPerDay).toBeCloseTo(1.7);
    expect(breakdown.headcount).toBe(25);
  });

  it("keeps full team and guildhall room earnings when a building is linked (Worked Example 1)", () => {
    const organization = BurgDowntime.addOrganization(1, {
      templateId: "thieves_guild",
      createBuildingTemplateId: "guildhall"
    });
    const breakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);

    expect(breakdown.hasBuilding).toBe(true);
    expect(breakdown.buildingIds).toHaveLength(1);
    expect(breakdown.modifiers.gp).toBe(56); // 17 from teams + 39 from the guildhall
    expect(breakdown.modifiers.influence).toBe(4); // sitting room
    expect(breakdown.take10GpPerDay).toBeCloseTo(6.6);
  });

  it("stacks tavern rooms with full scofflaw earnings (Worked Example 2)", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, { buildingIds: [building.id] });
    BurgDowntime.addTeam(1, organization.id, "scofflaws");

    const breakdown = BurgDowntime.calculateBurgBreakdown(burg);
    expect(breakdown.modifiers.gp).toBe(21); // bar 10 + common room 7 + storage 2 + scofflaws 2
    expect(breakdown.take10GpPerDay).toBeCloseTo(3.1);
    expect(breakdown.organizations[0].modifiers.gp).toBe(21);
  });

  it("halves a team when the organization has no linked building", () => {
    const organization = BurgDowntime.addOrganization(1, { name: "Cutpurses" });
    BurgDowntime.addTeam(1, organization.id, "scofflaws");

    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).modifiers.gp).toBe(1);
  });

  it("stores an organization treasury by resource", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    BurgDowntime.setOrganizationTreasury(1, organization.id, { gp: 12, goods: 3, influence: 1 });

    expect(organization.treasury).toEqual({ gp: 12, goods: 3, influence: 1, labor: 0, magic: 0 });
  });

  it("zeroes team earnings for a private organization", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, { buildingIds: [building.id], private: true });
    BurgDowntime.addTeam(1, organization.id, "scofflaws");

    const breakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);
    expect(breakdown.contributions).toEqual([]);
    expect(breakdown.modifiers.gp).toBe(0);
    expect(breakdown.headcount).toBe(5);
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(19);
  });
});

describe("BurgDowntime buildings and rooms", () => {
  it("halves room earnings when the building is broken", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    BurgDowntime.updateBuilding(1, building.id, { broken: true });

    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(9); // 5 + 3 + 1
  });

  it("halves only the broken room", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const bar = building.rooms.find(room => room.roomId === "bar")!;
    BurgDowntime.toggleRoomAugmentation(1, building.id, bar.id, "broken");

    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(14); // 5 + 7 + 2
  });

  it("zeroes room earnings for a private building", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, { buildingIds: [building.id] });
    BurgDowntime.addTeam(1, organization.id, "scofflaws");
    BurgDowntime.updateBuilding(1, building.id, { private: true });

    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(0);
    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).modifiers.gp).toBe(2);
  });

  it("excludes private teams and rooms from earnings", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    const cutpurses = organization.teams.find(team => team.teamId === "cutpurses")!;

    BurgDowntime.setTeamOutput(1, organization.id, cutpurses.id, "private");
    BurgDowntime.setRoomOutput(1, building.id, garden.id, "private");

    expect(cutpurses.private).toBe(true);
    expect(garden.private).toBe(true);
    expect(
      BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).contributions.some(
        item => item.sourceId === cutpurses.id
      )
    ).toBe(false);
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).contributions).toHaveLength(0);
  });

  it("tracks mobile building templates and their status", () => {
    const ship = BurgDowntime.addBuilding(1, { templateId: "sailing_ship" });
    expect(ship.vehicle).toEqual({ kind: "ship", status: "docked" });

    BurgDowntime.setVehicleStatus(1, ship.id, "traveling");
    expect(ship.vehicle?.status).toBe("traveling");

    const tavern = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    expect(tavern.vehicle).toBeUndefined();
    expect(() => BurgDowntime.setVehicleStatus(1, tavern.id, "away")).toThrow("not a vehicle");
  });

  it("adds +5 earnings for Furnishings", () => {
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(8);

    BurgDowntime.toggleRoomAugmentation(1, building.id, garden.id, "furnished");
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(13);
  });

  it("resolves context rooms only when the building has another earning room", () => {
    const building = BurgDowntime.addBuilding(1, {});
    BurgDowntime.addRoom(1, building.id, "courtyard");
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).modifiers.gp).toBe(0);

    BurgDowntime.addRoom(1, building.id, "bar");
    const breakdown = BurgDowntime.calculateBuildingBreakdown(burg, building.id);
    expect(breakdown.modifiers.gp).toBe(15); // bar 10 + courtyard 5
  });
});

describe("BurgDowntime upgrades", () => {
  it("returns the capital and time delta for a team upgrade", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const cutpurses = organization.teams.find(team => team.teamId === "cutpurses")!;
    const delta = BurgDowntime.upgradeTeam(1, organization.id, cutpurses.id, "robbers");

    expect(cutpurses.teamId).toBe("robbers");
    expect(delta.createCost).toEqual({ goods: 1, influence: 1, labor: 2, magic: 0, gp: 90 });
    expect(delta.timeDays).toBe(2);
  });

  it("returns the capital and time delta for a room upgrade", () => {
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    const delta = BurgDowntime.upgradeRoom(1, building.id, garden.id, "greenhouse");

    expect(garden.roomId).toBe("greenhouse");
    expect(delta.createCost).toEqual({ goods: 3, influence: 0, labor: 3, magic: 0, gp: 120 });
    expect(delta.timeDays).toBe(4);
  });

  it("rejects a non-upgrade unless repurposing is allowed", () => {
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];

    expect(() => BurgDowntime.upgradeRoom(1, building.id, garden.id, "forge")).toThrow();
    const delta = BurgDowntime.upgradeRoom(1, building.id, garden.id, "forge", { allowRepurpose: true });
    expect(garden.roomId).toBe("forge");
    expect(delta.createCost).toEqual({ goods: 4, influence: 1, labor: 4, magic: 0, gp: 190 });
  });

  it("repairs a capital selection the upgraded team cannot earn", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    const team = BurgDowntime.addTeam(1, organization.id, "driver")[0];
    BurgDowntime.setTeamCapital(1, organization.id, team.id, "goods");
    BurgDowntime.upgradeTeam(1, organization.id, team.id, "lackeys");

    expect(team.targetCapital).toBe("influence"); // lackeys earn influence and labor only
  });
});

describe("BurgDowntime economy sync", () => {
  it("writes one sim adjustment per synced organization and keeps other lines", () => {
    burg.simAdjustments = [{ name: "Temple works", value: 4 }];
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, {
      name: "Dockside",
      buildingIds: [building.id],
      syncToEconomy: true
    });
    BurgDowntime.addTeam(1, organization.id, "scofflaws");

    expect(burg.simAdjustments).toEqual([
      { name: "Temple works", value: 4 },
      { name: "Downtime: Dockside", value: 3.1 }
    ]);
    expect(burg.adjustments).toBeUndefined();
  });

  it("replaces stale downtime lines without duplicating them", () => {
    const organization = BurgDowntime.addOrganization(1, { name: "Guild", syncToEconomy: true });
    BurgDowntime.addTeam(1, organization.id, "soldiers");
    BurgDowntime.syncEconomyAdjustments(1);
    BurgDowntime.syncEconomyAdjustments(1);

    expect(burg.simAdjustments).toEqual([{ name: "Downtime: Guild", value: 1.2 }]);
  });

  it("removes the line when syncing is disabled or the organization is removed", () => {
    const first = BurgDowntime.addOrganization(1, { name: "First", syncToEconomy: true });
    BurgDowntime.addTeam(1, first.id, "soldiers");
    BurgDowntime.updateOrganization(1, first.id, { syncToEconomy: false });
    expect(burg.simAdjustments).toBeUndefined();

    const second = BurgDowntime.addOrganization(1, { name: "Second", syncToEconomy: true });
    BurgDowntime.addTeam(1, second.id, "soldiers");
    BurgDowntime.removeOrganization(1, second.id);
    expect(burg.simAdjustments).toBeUndefined();
  });

  it("does not write for private organizations", () => {
    const organization = BurgDowntime.addOrganization(1, { name: "Private", syncToEconomy: true, private: true });
    BurgDowntime.addTeam(1, organization.id, "soldiers");
    expect(burg.simAdjustments).toBeUndefined();
  });

  it("marks the living economy dirty when a line changes", () => {
    (pack as unknown as { history: unknown }).history = { living: { economyDirty: false } };
    const organization = BurgDowntime.addOrganization(1, { name: "Guild", syncToEconomy: true });
    BurgDowntime.addTeam(1, organization.id, "soldiers");

    expect(pack.history.living?.economyDirty).toBe(true);
  });
});

describe("BurgDowntime managers", () => {
  it("deducts an active manager wage from net income and syncs it", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, {
      buildingIds: [building.id],
      syncToEconomy: true
    });
    BurgDowntime.addManager(1, { kind: "org", id: organization.id }, "innkeeper");

    const breakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);
    expect(breakdown.take10GpPerDay).toBeCloseTo(2.9);
    expect(breakdown.dailyManagerWageGp).toBe(2);
    expect(breakdown.netTake10GpPerDay).toBeCloseTo(0.9);
    expect(breakdown.attritionStatus).toBe("protected");
    expect(burg.simAdjustments).toEqual([{ name: "Downtime: New Organization", value: 0.9 }]);
  });

  it("lets a building manager protect its organization without double counting", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, { buildingIds: [building.id] });
    const manager = BurgDowntime.addManager(1, { kind: "building", id: building.id }, "innkeeper", "Marta");

    expect(building.managers).toEqual([{ id: manager.id, managerId: "innkeeper", customName: "Marta", active: true }]);
    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).dailyManagerWageGp).toBe(2);
    expect(BurgDowntime.calculateBurgBreakdown(burg).dailyManagerWageGp).toBe(2);
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).attritionStatus).toBe("protected");
  });

  it("stops paying and protecting when the manager is inactive or removed", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    const manager = BurgDowntime.addManager(1, { kind: "org", id: organization.id }, "steward");
    BurgDowntime.setManagerWage(1, { kind: "org", id: organization.id }, manager.id, 1);
    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).dailyManagerWageGp).toBe(1);

    BurgDowntime.toggleManagerActive(1, { kind: "org", id: organization.id }, manager.id);
    const inactive = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);
    expect(inactive.dailyManagerWageGp).toBe(0);
    expect(inactive.attritionStatus).toBe("unmanaged");

    BurgDowntime.removeManager(1, { kind: "org", id: organization.id }, manager.id);
    expect(organization.managers).toBeUndefined();
  });

  it("supports multiple managers and removes them individually", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    const innkeeper = BurgDowntime.addManager(1, { kind: "org", id: organization.id }, "innkeeper");
    BurgDowntime.addManager(1, { kind: "org", id: organization.id }, "steward");

    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).dailyManagerWageGp).toBe(4);
    BurgDowntime.removeManager(1, { kind: "org", id: organization.id }, innkeeper.id);
    expect(organization.managers).toHaveLength(1);
    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).dailyManagerWageGp).toBe(2);
  });
});

describe("BurgDowntime lifecycle", () => {
  it("sells an organization for half its create cost", () => {
    burg.downtime = {
      organizations: [],
      buildings: [],
      capital: { gp: 0, goods: 0, influence: 0, labor: 0, magic: 0 }
    };
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });

    BurgDowntime.removeOrganization(1, organization.id, { sell: true });
    expect(downtime().organizations).toEqual([]);
    expect(downtime().capital).toEqual({ gp: 385, goods: 2, influence: 7, labor: 6, magic: 0 });
  });

  it("clears parent links when the parent organization is removed", () => {
    const parent = BurgDowntime.addOrganization(1, { name: "Parent" });
    const child = BurgDowntime.addOrganization(1, { name: "Child" });
    BurgDowntime.updateOrganization(1, child.id, { parent: { burgId: 1, organizationId: parent.id } });
    expect(child.parent).toEqual({ burgId: 1, organizationId: parent.id });

    BurgDowntime.removeOrganization(1, parent.id);
    expect(child.parent).toBeUndefined();
  });

  it("removes a building from every organization that linked it", () => {
    const building = BurgDowntime.addBuilding(1, {});
    const organization = BurgDowntime.addOrganization(1, { buildingIds: [building.id] });

    BurgDowntime.removeBuilding(1, building.id);
    expect(downtime().buildings).toEqual([]);
    expect(organization.buildingIds).toEqual([]);
  });

  it("drops the downtime state when the last organization is removed", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    BurgDowntime.removeOrganization(1, organization.id);
    expect(burg.downtime).toBeUndefined();
  });

  it("creates template rooms and keeps their augmentation flags", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "mansion" });
    expect(building.rooms.filter(room => room.roomId === "bedroom")).toHaveLength(4);
    expect(building.rooms.filter(room => room.furnished).length).toBeGreaterThan(0);
    expect(BurgDowntime.calculateBuildingBreakdown(burg, building.id).take10GpPerDay).toBeGreaterThan(0);
  });
});
