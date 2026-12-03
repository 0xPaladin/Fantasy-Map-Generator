import {
  getPfBuilding,
  getPfManager,
  getPfOrganization,
  getPfRoom,
  getPfTeam,
  PF_CAPITAL_COSTS
} from "@/data/pathfinder-downtime";
import type { Burg } from "@/model/political/burgs-generator";
import { clearDowntimeLinks } from "@/model/political/kingdom-links";
import type {
  BurgBuilding,
  BurgDowntimeState,
  BurgManagerAssignment,
  BurgOrganization,
  BurgRoomInstance,
  BurgTeamInstance,
  BurgVehicleStatus,
  DowntimeBuildingBreakdown,
  DowntimeBurgBreakdown,
  DowntimeCapitalCost,
  DowntimeCapitalEarnings,
  DowntimeCapitalPool,
  DowntimeCapitalType,
  DowntimeCheckResult,
  DowntimeContribution,
  DowntimeOrganizationBreakdown,
  DowntimeOrganizationRef,
  DowntimeUpgradeDelta,
  PfRoomDef
} from "@/types/pathfinder-downtime";
import { rand } from "@/utils/probability-utils";

const CAPITAL_TYPES = ["gp", "goods", "influence", "labor", "magic"] as const;
const DOWNTIME_PREFIX = "Downtime: ";

export interface DowntimeAddOrganizationOptions {
  name?: string;
  templateId?: string;
  buildingIds?: string[];
  createBuildingTemplateId?: string;
  createBuildingName?: string;
  syncToEconomy?: boolean;
  private?: boolean;
}

export interface DowntimeAddBuildingOptions {
  name?: string;
  templateId?: string;
  linkOrgId?: string;
  private?: boolean;
}

export interface DowntimeUpgradeOptions {
  allowRepurpose?: boolean;
}

export interface DowntimeSellOptions {
  sell?: boolean;
}

export interface DowntimeOrganizationPatch {
  name?: string;
  parent?: DowntimeOrganizationRef | null;
  private?: boolean;
  syncToEconomy?: boolean;
  buildingIds?: string[];
  note?: string;
}

export interface DowntimeBuildingPatch {
  name?: string;
  private?: boolean;
  broken?: boolean;
  note?: string;
}

export interface DowntimeManagerTarget {
  kind: "org" | "building";
  id: string;
}

export interface DowntimeManagerPatch {
  managerId?: string;
  customName?: string;
  wageGp?: number | null;
  active?: boolean;
}

function zeroPool(): DowntimeCapitalPool {
  return { gp: 0, goods: 0, influence: 0, labor: 0, magic: 0 };
}

function addCost(target: DowntimeCapitalCost, cost: DowntimeCapitalCost, multiplier = 1): void {
  for (const type of CAPITAL_TYPES) target[type] += cost[type] * multiplier;
}

function creditCapital(pool: DowntimeCapitalPool, cost: DowntimeCapitalCost, share: number): void {
  for (const type of CAPITAL_TYPES) pool[type] += Math.floor(cost[type] * share);
}

function upgradeDelta(
  from: DowntimeCapitalCost,
  to: DowntimeCapitalCost,
  fromTime: number,
  toTime: number
): DowntimeUpgradeDelta {
  const createCost = zeroPool();
  for (const type of CAPITAL_TYPES) createCost[type] = Math.max(0, to[type] - from[type]);
  return { createCost, timeDays: Math.max(0, toTime - fromTime) };
}

function managerWageGp(managers: readonly BurgManagerAssignment[] | undefined): number {
  return (managers ?? []).reduce(
    (sum, manager) => sum + (manager.active ? (manager.wageGp ?? getPfManager(manager.managerId)?.wageGp ?? 0) : 0),
    0
  );
}

function hasActiveManager(managers: readonly BurgManagerAssignment[] | undefined): boolean {
  return Boolean(managers?.some(manager => manager.active));
}

function nextId(prefix: string, items: readonly { id: string }[]): string {
  const ids = new Set(items.map(item => item.id));
  let index = 1;
  while (ids.has(`${prefix}${index}`)) index++;
  return `${prefix}${index}`;
}

class BurgDowntimeModule {
  addOrganization(burgId: number, options: DowntimeAddOrganizationOptions): BurgOrganization {
    const burg = this.livingBurg(burgId);
    const template = options.templateId ? getPfOrganization(options.templateId) : undefined;
    if (options.templateId && !template) throw new Error(`Unknown organization template ${options.templateId}`);
    if (options.createBuildingTemplateId && !getPfBuilding(options.createBuildingTemplateId)) {
      throw new Error(`Unknown building template ${options.createBuildingTemplateId}`);
    }
    for (const buildingId of options.buildingIds ?? []) this.findBuilding(burg, buildingId);

    const state = this.getState(burg);
    const organization: BurgOrganization = {
      id: nextId("org", state.organizations),
      name: options.name?.trim() || template?.name || "New Organization",
      teams: [],
      buildingIds: []
    };
    if (options.templateId) organization.templateId = options.templateId;
    if (options.private) organization.private = true;
    if (options.syncToEconomy) organization.syncToEconomy = true;
    if (template) {
      for (const recipe of template.teams) {
        for (let k = 0; k < recipe.count; k++) {
          organization.teams.push(this.createTeamInstance(organization.teams, recipe.teamId));
        }
      }
    }
    for (const buildingId of options.buildingIds ?? []) {
      if (!organization.buildingIds.includes(buildingId)) organization.buildingIds.push(buildingId);
    }

    state.organizations.push(organization);
    if (options.createBuildingTemplateId) {
      this.addBuilding(burgId, {
        name: options.createBuildingName,
        templateId: options.createBuildingTemplateId,
        linkOrgId: organization.id
      });
    }
    this.commit(burg);
    return organization;
  }

  updateOrganization(burgId: number, organizationId: string, patch: DowntimeOrganizationPatch): BurgOrganization {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);

    if (patch.name !== undefined) {
      const name = patch.name.trim();
      if (!name) throw new Error("An organization needs a name");
      organization.name = name;
    }
    if (patch.parent !== undefined) {
      if (patch.parent === null) delete organization.parent;
      else {
        const { burgId, organizationId: parentId } = patch.parent;
        if (burgId === burg.i && parentId === organization.id) {
          throw new Error("An organization cannot be its own parent");
        }
        const parent = pack.burgs[burgId]?.downtime?.organizations.find(item => item.id === parentId);
        if (!parent) throw new Error(`Parent organization ${parentId} does not exist`);
        organization.parent = { burgId, organizationId: parentId };
      }
    }
    if (patch.private !== undefined) {
      if (patch.private) organization.private = true;
      else delete organization.private;
    }
    if (patch.syncToEconomy !== undefined) {
      if (patch.syncToEconomy) organization.syncToEconomy = true;
      else delete organization.syncToEconomy;
    }
    if (patch.buildingIds !== undefined) {
      const buildingIds = [...new Set(patch.buildingIds)];
      for (const buildingId of buildingIds) this.findBuilding(burg, buildingId);
      organization.buildingIds = buildingIds;
    }
    if (patch.note !== undefined) {
      const note = patch.note.trim();
      if (note) organization.note = note;
      else delete organization.note;
    }
    this.commit(burg);
    return organization;
  }

  /** Set any of an organization's five treasury resources. */
  setOrganizationTreasury(
    burgId: number,
    organizationId: string,
    patch: Partial<DowntimeCapitalPool>
  ): BurgOrganization {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);
    const treasury = organization.treasury ?? zeroPool();
    for (const type of CAPITAL_TYPES) {
      const value = patch[type];
      if (value === undefined) continue;
      if (!Number.isFinite(value)) throw new Error("The treasury must be a finite number");
      treasury[type] = value;
    }
    organization.treasury = treasury;
    this.commit(burg);
    return organization;
  }

  addManager(
    burgId: number,
    target: DowntimeManagerTarget,
    managerId: string,
    customName?: string
  ): BurgManagerAssignment {
    const burg = this.livingBurg(burgId);
    const entity = this.resolveManagerTarget(burg, target);
    if (!getPfManager(managerId)) throw new Error(`Unknown manager ${managerId}`);
    entity.managers ??= [];
    const managers = entity.managers;
    const assignment: BurgManagerAssignment = { id: nextId("m", managers), managerId, active: true };
    if (customName !== undefined) {
      const name = customName.trim();
      if (name) assignment.customName = name;
    }
    managers.push(assignment);
    this.commit(burg);
    return assignment;
  }

  updateManager(
    burgId: number,
    target: DowntimeManagerTarget,
    managerInstanceId: string,
    patch: DowntimeManagerPatch
  ): BurgManagerAssignment {
    const burg = this.livingBurg(burgId);
    const entity = this.resolveManagerTarget(burg, target);
    const assignment = entity.managers?.find(manager => manager.id === managerInstanceId);
    if (!assignment) throw new Error(`Manager ${managerInstanceId} is not assigned`);
    if (patch.managerId !== undefined) {
      if (!getPfManager(patch.managerId)) throw new Error(`Unknown manager ${patch.managerId}`);
      assignment.managerId = patch.managerId;
    }
    if (patch.customName !== undefined) {
      const name = patch.customName.trim();
      if (name) assignment.customName = name;
      else delete assignment.customName;
    }
    if (patch.wageGp !== undefined) {
      if (patch.wageGp === null) delete assignment.wageGp;
      else {
        if (!Number.isFinite(patch.wageGp) || patch.wageGp < 0)
          throw new Error("The manager wage must be zero or more");
        assignment.wageGp = patch.wageGp;
      }
    }
    if (patch.active !== undefined) assignment.active = patch.active;
    this.commit(burg);
    return assignment;
  }

  setManagerWage(
    burgId: number,
    target: DowntimeManagerTarget,
    managerInstanceId: string,
    wageGp: number | null
  ): BurgManagerAssignment {
    return this.updateManager(burgId, target, managerInstanceId, { wageGp });
  }

  toggleManagerActive(burgId: number, target: DowntimeManagerTarget, managerInstanceId: string): BurgManagerAssignment {
    const burg = this.livingBurg(burgId);
    const entity = this.resolveManagerTarget(burg, target);
    const assignment = entity.managers?.find(manager => manager.id === managerInstanceId);
    if (!assignment) throw new Error(`Manager ${managerInstanceId} is not assigned`);
    return this.updateManager(burgId, target, managerInstanceId, { active: !assignment.active });
  }

  removeManager(burgId: number, target: DowntimeManagerTarget, managerInstanceId: string): void {
    const burg = this.livingBurg(burgId);
    const entity = this.resolveManagerTarget(burg, target);
    if (!entity.managers?.some(manager => manager.id === managerInstanceId)) {
      throw new Error(`Manager ${managerInstanceId} is not assigned`);
    }
    entity.managers = entity.managers.filter(manager => manager.id !== managerInstanceId);
    if (!entity.managers.length) delete entity.managers;
    this.commit(burg);
  }

  removeOrganization(burgId: number, organizationId: string, options: DowntimeSellOptions = {}): void {
    const burg = this.livingBurg(burgId);
    const state = this.requireState(burg);
    const organization = this.findOrganization(burg, organizationId);
    const cost = this.organizationCost(organization);
    state.organizations = state.organizations.filter(item => item.id !== organizationId);
    for (const otherBurg of pack.burgs) {
      for (const other of otherBurg?.downtime?.organizations ?? []) {
        if (other.parent?.burgId === burg.i && other.parent.organizationId === organizationId) delete other.parent;
      }
    }
    if (options.sell && state.capital) creditCapital(state.capital, cost, 0.5);
    this.commit(burg);
  }

  addTeam(burgId: number, organizationId: string, teamId: string, count = 1): BurgTeamInstance[] {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);
    const quantity = this.quantity(count);
    const created: BurgTeamInstance[] = [];
    for (let k = 0; k < quantity; k++) {
      const team = this.createTeamInstance(organization.teams, teamId);
      organization.teams.push(team);
      created.push(team);
    }
    this.commit(burg);
    return created;
  }

  upgradeTeam(
    burgId: number,
    organizationId: string,
    teamInstanceId: string,
    targetTeamId: string,
    options: DowntimeUpgradeOptions = {}
  ): DowntimeUpgradeDelta {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);
    const team = this.findTeam(organization, teamInstanceId);
    const from = getPfTeam(team.teamId);
    const to = getPfTeam(targetTeamId);
    if (!from) throw new Error(`Unknown team ${team.teamId}`);
    if (!to) throw new Error(`Unknown team ${targetTeamId}`);
    if (!options.allowRepurpose && !from.upgradesTo.includes(targetTeamId)) {
      throw new Error(`${targetTeamId} is not an upgrade of ${team.teamId}`);
    }

    const delta = upgradeDelta(from.createCost, to.createCost, from.timeDays, to.timeDays);
    team.teamId = targetTeamId;
    this.repairTeamCapital(team, to);
    this.commit(burg);
    return delta;
  }

  setTeamCapital(
    burgId: number,
    organizationId: string,
    teamInstanceId: string,
    capitalType: string
  ): BurgTeamInstance {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);
    const team = this.findTeam(organization, teamInstanceId);
    const definition = getPfTeam(team.teamId);
    if (!definition) throw new Error(`Unknown team ${team.teamId}`);
    if (!definition.earningsTypes.includes(capitalType as DowntimeCapitalType)) {
      throw new Error(`${team.teamId} cannot earn ${capitalType}`);
    }
    team.targetCapital = capitalType as DowntimeCapitalType;
    this.commit(burg);
    return team;
  }

  /** Set a team's output, or hide it from income with "private". */
  setTeamOutput(
    burgId: number,
    organizationId: string,
    teamInstanceId: string,
    output: DowntimeCapitalType | "private"
  ): BurgTeamInstance {
    const burg = this.livingBurg(burgId);
    const organization = this.findOrganization(burg, organizationId);
    const team = this.findTeam(organization, teamInstanceId);
    if (output === "private") {
      team.private = true;
      this.commit(burg);
      return team;
    }
    const definition = getPfTeam(team.teamId);
    if (!definition) throw new Error(`Unknown team ${team.teamId}`);
    if (!definition.earningsTypes.includes(output)) throw new Error(`${team.teamId} cannot earn ${output}`);
    team.targetCapital = output;
    delete team.private;
    this.commit(burg);
    return team;
  }

  removeTeam(burgId: number, organizationId: string, teamInstanceId: string, options: DowntimeSellOptions = {}): void {
    const burg = this.livingBurg(burgId);
    const state = this.requireState(burg);
    const organization = this.findOrganization(burg, organizationId);
    const team = this.findTeam(organization, teamInstanceId);
    const definition = getPfTeam(team.teamId);
    organization.teams = organization.teams.filter(item => item.id !== teamInstanceId);
    if (options.sell && state.capital && definition) creditCapital(state.capital, definition.createCost, 0.5);
    this.commit(burg);
  }

  addBuilding(burgId: number, options: DowntimeAddBuildingOptions): BurgBuilding {
    const burg = this.livingBurg(burgId);
    const template = options.templateId ? getPfBuilding(options.templateId) : undefined;
    if (options.templateId && !template) throw new Error(`Unknown building template ${options.templateId}`);
    const linkedOrganization = options.linkOrgId ? this.findOrganization(burg, options.linkOrgId) : undefined;

    const state = this.getState(burg);
    const building: BurgBuilding = {
      id: nextId("b", state.buildings),
      name: options.name?.trim() || template?.name || "New Building",
      rooms: []
    };
    if (options.templateId) building.templateId = options.templateId;
    if (options.private) building.private = true;
    if (template?.vehicleKind) building.vehicle = { kind: template.vehicleKind, status: "docked" };
    if (template) {
      for (const recipe of template.rooms) {
        for (let k = 0; k < recipe.count; k++) {
          building.rooms.push(this.createRoomInstance(building.rooms, recipe.roomId, recipe));
        }
      }
    }

    state.buildings.push(building);
    if (linkedOrganization && !linkedOrganization.buildingIds.includes(building.id)) {
      linkedOrganization.buildingIds.push(building.id);
    }
    this.commit(burg);
    return building;
  }

  updateBuilding(burgId: number, buildingId: string, patch: DowntimeBuildingPatch): BurgBuilding {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);

    if (patch.name !== undefined) {
      const name = patch.name.trim();
      if (!name) throw new Error("A building needs a name");
      building.name = name;
    }
    if (patch.private !== undefined) {
      if (patch.private) building.private = true;
      else delete building.private;
    }
    if (patch.broken !== undefined) {
      if (patch.broken) building.broken = true;
      else delete building.broken;
    }
    if (patch.note !== undefined) {
      const note = patch.note.trim();
      if (note) building.note = note;
      else delete building.note;
    }
    this.commit(burg);
    return building;
  }

  setVehicleStatus(burgId: number, buildingId: string, status: BurgVehicleStatus): BurgBuilding {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    if (!building.vehicle) throw new Error("This building is not a vehicle");
    if (!["docked", "traveling", "away"].includes(status)) throw new Error(`Unknown vehicle status ${status}`);
    building.vehicle.status = status;
    this.commit(burg);
    return building;
  }

  removeBuilding(burgId: number, buildingId: string, options: DowntimeSellOptions = {}): void {
    const burg = this.livingBurg(burgId);
    const state = this.requireState(burg);
    const building = this.findBuilding(burg, buildingId);
    const cost = this.buildingCost(building);
    state.buildings = state.buildings.filter(item => item.id !== buildingId);
    for (const organization of state.organizations) {
      organization.buildingIds = organization.buildingIds.filter(id => id !== buildingId);
    }
    if (options.sell && state.capital) creditCapital(state.capital, cost, 0.5);
    clearDowntimeLinks(burgId, buildingId);
    this.commit(burg);
  }

  addRoom(burgId: number, buildingId: string, roomId: string, count = 1): BurgRoomInstance[] {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const quantity = this.quantity(count);
    const created: BurgRoomInstance[] = [];
    for (let k = 0; k < quantity; k++) {
      const room = this.createRoomInstance(building.rooms, roomId);
      building.rooms.push(room);
      created.push(room);
    }
    this.commit(burg);
    return created;
  }

  upgradeRoom(
    burgId: number,
    buildingId: string,
    roomInstanceId: string,
    targetRoomId: string,
    options: DowntimeUpgradeOptions = {}
  ): DowntimeUpgradeDelta {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    const from = getPfRoom(room.roomId);
    const to = getPfRoom(targetRoomId);
    if (!from) throw new Error(`Unknown room ${room.roomId}`);
    if (!to) throw new Error(`Unknown room ${targetRoomId}`);
    if (!options.allowRepurpose && !from.upgradesTo.includes(targetRoomId)) {
      throw new Error(`${targetRoomId} is not an upgrade of ${room.roomId}`);
    }

    const delta = upgradeDelta(from.createCost, to.createCost, from.timeDays, to.timeDays);
    room.roomId = targetRoomId;
    this.repairRoomCapital(room, to);
    this.commit(burg);
    return delta;
  }

  setRoomCapital(burgId: number, buildingId: string, roomInstanceId: string, capitalType: string): BurgRoomInstance {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    const definition = getPfRoom(room.roomId);
    if (!definition) throw new Error(`Unknown room ${room.roomId}`);
    if (!definition.earningsTypes.includes(capitalType as DowntimeCapitalType)) {
      throw new Error(`${room.roomId} cannot earn ${capitalType}`);
    }
    room.targetCapital = capitalType as DowntimeCapitalType;
    this.commit(burg);
    return room;
  }

  /** Hide a room from income calculations, or show it again. */
  setRoomPrivate(burgId: number, buildingId: string, roomInstanceId: string, isPrivate: boolean): BurgRoomInstance {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    if (isPrivate) room.private = true;
    else delete room.private;
    this.commit(burg);
    return room;
  }

  /** Set a room's output, or hide it from income with "private". */
  setRoomOutput(
    burgId: number,
    buildingId: string,
    roomInstanceId: string,
    output: DowntimeCapitalType | "private"
  ): BurgRoomInstance {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    if (output === "private") {
      room.private = true;
      this.commit(burg);
      return room;
    }
    const definition = getPfRoom(room.roomId);
    if (!definition) throw new Error(`Unknown room ${room.roomId}`);
    if (!definition.earningsTypes.includes(output)) throw new Error(`${room.roomId} cannot earn ${output}`);
    room.targetCapital = output;
    delete room.private;
    this.commit(burg);
    return room;
  }

  toggleRoomAugmentation(
    burgId: number,
    buildingId: string,
    roomInstanceId: string,
    kind: "furnished" | "fortified" | "broken"
  ): boolean {
    const burg = this.livingBurg(burgId);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    const next = !room[kind];
    if (next) room[kind] = true;
    else delete room[kind];
    this.commit(burg);
    return next;
  }

  removeRoom(burgId: number, buildingId: string, roomInstanceId: string, options: DowntimeSellOptions = {}): void {
    const burg = this.livingBurg(burgId);
    const state = this.requireState(burg);
    const building = this.findBuilding(burg, buildingId);
    const room = this.findRoom(building, roomInstanceId);
    const cost = this.roomInstanceCost(room);
    building.rooms = building.rooms.filter(item => item.id !== roomInstanceId);
    if (options.sell && state.capital) creditCapital(state.capital, cost, 0.5);
    this.commit(burg);
  }

  calculateOrganizationBreakdown(burg: Burg, organizationId: string): DowntimeOrganizationBreakdown {
    const organization = this.findOrganization(burg, organizationId);
    const buildings = organization.buildingIds
      .map(id => burg.downtime?.buildings.find(building => building.id === id))
      .filter((building): building is BurgBuilding => Boolean(building));
    const hasBuilding = buildings.length > 0;
    const teams = this.teamContributions(organization, hasBuilding);
    const contributions = organization.private ? [] : [...teams.contributions];
    if (!organization.private) {
      for (const building of buildings) contributions.push(...this.roomContributions(building));
    }
    const summary = this.summarize(contributions);
    const dailyManagerWageGp =
      managerWageGp(organization.managers) +
      buildings.reduce((sum, building) => sum + managerWageGp(building.managers), 0);
    const protectedByManager =
      hasActiveManager(organization.managers) || buildings.some(building => hasActiveManager(building.managers));

    return {
      organizationId: organization.id,
      name: organization.name,
      teamCount: teams.teamCount,
      headcount: teams.headcount,
      hasBuilding,
      buildingIds: buildings.map(building => building.id),
      contributions,
      ...summary,
      dailyManagerWageGp,
      netTake10GpPerDay: summary.take10GpPerDay - dailyManagerWageGp,
      attritionStatus: protectedByManager ? "protected" : "unmanaged"
    };
  }

  calculateBuildingBreakdown(burg: Burg, buildingId: string): DowntimeBuildingBreakdown {
    const building = this.findBuilding(burg, buildingId);
    const contributions = this.roomContributions(building);
    const summary = this.summarize(contributions);
    const linkedOrganizationIds = (burg.downtime?.organizations ?? [])
      .filter(organization => organization.buildingIds.includes(buildingId))
      .map(organization => organization.id);
    const dailyManagerWageGp = managerWageGp(building.managers);

    return {
      buildingId: building.id,
      name: building.name,
      roomCount: building.rooms.length,
      linkedOrganizationIds,
      contributions,
      ...summary,
      dailyManagerWageGp,
      netTake10GpPerDay: summary.take10GpPerDay - dailyManagerWageGp,
      attritionStatus: hasActiveManager(building.managers) ? "protected" : "unmanaged"
    };
  }

  calculateBurgBreakdown(burg: Burg): DowntimeBurgBreakdown {
    const state = burg.downtime;
    if (!state) {
      return {
        organizations: [],
        buildings: [],
        contributions: [],
        ...this.summarize([]),
        dailyManagerWageGp: 0,
        netTake10GpPerDay: 0,
        attritionStatus: "unmanaged",
        teamCount: 0,
        headcount: 0
      };
    }

    const organizations = state.organizations.map(organization =>
      this.calculateOrganizationBreakdown(burg, organization.id)
    );
    const buildings = state.buildings.map(building => this.calculateBuildingBreakdown(burg, building.id));
    const contributions = [
      ...organizations.flatMap(organization => organization.contributions.filter(item => item.source === "team")),
      ...buildings.flatMap(building => building.contributions)
    ];
    const summary = this.summarize(contributions);
    const dailyManagerWageGp =
      state.organizations.reduce((sum, organization) => sum + managerWageGp(organization.managers), 0) +
      state.buildings.reduce((sum, building) => sum + managerWageGp(building.managers), 0);
    const protectedByManager =
      state.organizations.some(organization => hasActiveManager(organization.managers)) ||
      state.buildings.some(building => hasActiveManager(building.managers));

    return {
      organizations,
      buildings,
      contributions,
      ...summary,
      dailyManagerWageGp,
      netTake10GpPerDay: summary.take10GpPerDay - dailyManagerWageGp,
      attritionStatus: protectedByManager ? "protected" : "unmanaged",
      teamCount: organizations.reduce((sum, organization) => sum + organization.teamCount, 0),
      headcount: organizations.reduce((sum, organization) => sum + organization.headcount, 0)
    };
  }

  /** Resolve one capital check with a given d20 roll. */
  resolveCheck(capitalType: DowntimeCapitalType, modifier: number, roll: number): DowntimeCheckResult {
    const total = roll + modifier;
    if (capitalType === "gp") {
      return { capitalType, roll, modifier, total, earned: Math.max(0, total) / 10, earnedCost: 0 };
    }
    const points = total >= 20 ? Math.floor(total / 10) : 0;
    return {
      capitalType,
      roll,
      modifier,
      total,
      earned: points,
      earnedCost: points * PF_CAPITAL_COSTS[capitalType].earned
    };
  }

  rollCapitalChecks(breakdown: { earnings: readonly DowntimeCapitalEarnings[] }): DowntimeCheckResult[] {
    return breakdown.earnings.map(earning => this.resolveCheck(earning.capitalType, earning.modifier, rand(1, 20)));
  }

  /** Replace only the "Downtime: " lines in the burg's sim adjustments. */
  syncEconomyAdjustments(burgId: number): void {
    const burg = this.livingBurg(burgId);
    const lines: { name: string; value: number }[] = [];
    for (const organization of burg.downtime?.organizations ?? []) {
      if (!organization.syncToEconomy || organization.private) continue;
      const breakdown = this.calculateOrganizationBreakdown(burg, organization.id);
      const value = Math.round(breakdown.netTake10GpPerDay * 100) / 100;
      if (Math.abs(value) < 0.01) continue;
      lines.push({ name: `${DOWNTIME_PREFIX}${organization.name}`, value });
    }

    const current = burg.simAdjustments ?? [];
    const next = [...current.filter(line => !line.name.startsWith(DOWNTIME_PREFIX)), ...lines];
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    if (next.length) burg.simAdjustments = next;
    else delete burg.simAdjustments;
    if (pack.history?.living) pack.history.living.economyDirty = true;
  }

  private teamContributions(
    organization: BurgOrganization,
    hasBuilding: boolean
  ): { contributions: DowntimeContribution[]; teamCount: number; headcount: number } {
    const contributions: DowntimeContribution[] = [];
    let headcount = 0;

    for (const team of organization.teams) {
      const definition = getPfTeam(team.teamId);
      if (!definition) continue;
      headcount += definition.sizePeople;
      if (organization.private || team.private) continue;

      const baseBonus = definition.earningsBonus;
      const modifier = hasBuilding ? baseBonus : Math.floor(baseBonus / 2);
      if (modifier <= 0) continue;
      contributions.push({
        source: "team",
        sourceId: team.id,
        name: team.customName?.trim() || definition.name,
        capitalType: this.teamCapital(team, definition.earningsTypes),
        modifier,
        baseBonus
      });
    }

    return { contributions, teamCount: organization.teams.length, headcount };
  }

  private roomContributions(building: BurgBuilding): DowntimeContribution[] {
    if (building.private) return [];

    const contributions: DowntimeContribution[] = [];
    const activeOutputs = new Map<DowntimeCapitalType, number>();
    const buildingCapitalRooms: { room: BurgRoomInstance; definition: PfRoomDef; bonus: number; full: number }[] = [];

    for (const room of building.rooms) {
      if (room.private) continue;
      const definition = getPfRoom(room.roomId);
      if (!definition || definition.augmentation || definition.earningsBonus === 0) continue;
      const { bonus, full } = this.roomBonus(building, room, definition);
      if (bonus <= 0) continue;

      if (definition.buildingCapital) {
        buildingCapitalRooms.push({ room, definition, bonus, full });
        continue;
      }
      const capitalType = this.roomCapital(room, definition);
      contributions.push({
        source: "room",
        sourceId: room.id,
        name: room.customName?.trim() || definition.name,
        capitalType,
        modifier: bonus,
        baseBonus: full
      });
      activeOutputs.set(capitalType, (activeOutputs.get(capitalType) ?? 0) + bonus);
    }

    if (buildingCapitalRooms.length && activeOutputs.size) {
      const primary = [...activeOutputs.entries()].sort(
        ([typeA, bonusA], [typeB, bonusB]) =>
          bonusB - bonusA || CAPITAL_TYPES.indexOf(typeA) - CAPITAL_TYPES.indexOf(typeB)
      )[0][0];
      for (const { room, definition, bonus, full } of buildingCapitalRooms) {
        const capitalType = activeOutputs.has(room.targetCapital) ? room.targetCapital : primary;
        contributions.push({
          source: "room",
          sourceId: room.id,
          name: room.customName?.trim() || definition.name,
          capitalType,
          modifier: bonus,
          baseBonus: full
        });
      }
    }

    return contributions;
  }

  private roomBonus(
    building: BurgBuilding,
    room: BurgRoomInstance,
    definition: PfRoomDef
  ): { bonus: number; full: number } {
    const full = definition.earningsBonus + (room.furnished ? 5 : 0);
    return { bonus: building.broken || room.broken ? Math.floor(full / 2) : full, full };
  }

  private summarize(contributions: readonly DowntimeContribution[]): {
    modifiers: DowntimeCapitalPool;
    earnings: DowntimeCapitalEarnings[];
    take10GpPerDay: number;
  } {
    const modifiers = zeroPool();
    for (const contribution of contributions) modifiers[contribution.capitalType] += contribution.modifier;

    const earnings = CAPITAL_TYPES.map(capitalType => this.capitalEarnings(capitalType, modifiers[capitalType]));
    return { modifiers, earnings, take10GpPerDay: earnings[0].take10 };
  }

  private capitalEarnings(capitalType: DowntimeCapitalType, modifier: number): DowntimeCapitalEarnings {
    if (capitalType === "gp") {
      return {
        capitalType,
        modifier,
        take10: modifier > 0 ? (10 + modifier) / 10 : 0,
        earnedCost: 0
      };
    }
    const total = 10 + modifier;
    const points = total >= 20 ? Math.floor(total / 10) : 0;
    return { capitalType, modifier, take10: points, earnedCost: points * PF_CAPITAL_COSTS[capitalType].earned };
  }

  private teamCapital(team: BurgTeamInstance, earningsTypes: readonly DowntimeCapitalType[]): DowntimeCapitalType {
    if (earningsTypes.includes(team.targetCapital)) return team.targetCapital;
    return earningsTypes[0] ?? "gp";
  }

  private roomCapital(room: BurgRoomInstance, definition: PfRoomDef): DowntimeCapitalType {
    if (definition.earningsTypes.includes(room.targetCapital)) return room.targetCapital;
    return definition.earningsTypes[0] ?? "gp";
  }

  private repairTeamCapital(
    team: BurgTeamInstance,
    definition: { earningsTypes: readonly DowntimeCapitalType[] }
  ): void {
    if (!definition.earningsTypes.includes(team.targetCapital))
      team.targetCapital = definition.earningsTypes[0] ?? "gp";
  }

  private repairRoomCapital(room: BurgRoomInstance, definition: PfRoomDef): void {
    if (!definition.earningsTypes.includes(room.targetCapital))
      room.targetCapital = definition.earningsTypes[0] ?? "gp";
  }

  private createTeamInstance(teams: readonly BurgTeamInstance[], teamId: string): BurgTeamInstance {
    const definition = getPfTeam(teamId);
    if (!definition) throw new Error(`Unknown team ${teamId}`);
    return {
      id: nextId("t", teams),
      teamId,
      targetCapital: definition.earningsTypes.includes("gp") ? "gp" : (definition.earningsTypes[0] ?? "gp")
    };
  }

  private createRoomInstance(
    rooms: readonly BurgRoomInstance[],
    roomId: string,
    flags: { furnished?: boolean; fortified?: boolean } = {}
  ): BurgRoomInstance {
    const definition = getPfRoom(roomId);
    if (!definition) throw new Error(`Unknown room ${roomId}`);
    if (definition.augmentation) throw new Error(`${definition.name} is a room augmentation, not a room`);
    const room: BurgRoomInstance = {
      id: nextId("r", rooms),
      roomId,
      targetCapital: definition.earningsTypes.includes("gp") ? "gp" : (definition.earningsTypes[0] ?? "gp")
    };
    if (flags.furnished) room.furnished = true;
    if (flags.fortified) room.fortified = true;
    return room;
  }

  private organizationCost(organization: BurgOrganization): DowntimeCapitalCost {
    const total = zeroPool();
    for (const team of organization.teams) {
      const definition = getPfTeam(team.teamId);
      if (definition) addCost(total, definition.createCost);
    }
    return total;
  }

  private buildingCost(building: BurgBuilding): DowntimeCapitalCost {
    const total = zeroPool();
    for (const room of building.rooms) addCost(total, this.roomInstanceCost(room));
    return total;
  }

  private roomInstanceCost(room: BurgRoomInstance): DowntimeCapitalCost {
    const total = zeroPool();
    const definition = getPfRoom(room.roomId);
    if (definition) addCost(total, definition.createCost);
    if (room.furnished) {
      const furnishings = getPfRoom("furnishings");
      if (furnishings) addCost(total, furnishings.createCost);
    }
    if (room.fortified) {
      const fortification = getPfRoom("fortification");
      if (fortification) addCost(total, fortification.createCost);
    }
    return total;
  }

  private livingBurg(burgId: number): Burg {
    const burg = pack.burgs[burgId];
    if (!burg || burg.removed) throw new Error(`Burg ${burgId} does not exist`);
    return burg;
  }

  private getState(burg: Burg): BurgDowntimeState {
    burg.downtime ??= { organizations: [], buildings: [] };
    return burg.downtime;
  }

  private requireState(burg: Burg): BurgDowntimeState {
    if (!burg.downtime) throw new Error(`Burg ${burg.i} has no downtime state`);
    return burg.downtime;
  }

  private commit(burg: Burg): void {
    this.prune(burg);
    this.syncEconomyAdjustments(burg.i);
  }

  private prune(burg: Burg): void {
    const state = burg.downtime;
    if (!state) return;
    if (!state.organizations.length && !state.buildings.length && !state.capital) delete burg.downtime;
  }

  private findOrganization(burg: Burg, organizationId: string): BurgOrganization {
    const organization = burg.downtime?.organizations.find(item => item.id === organizationId);
    if (!organization) throw new Error(`Organization ${organizationId} does not exist in burg ${burg.i}`);
    return organization;
  }

  private resolveManagerTarget(burg: Burg, target: DowntimeManagerTarget): BurgOrganization | BurgBuilding {
    return target.kind === "org" ? this.findOrganization(burg, target.id) : this.findBuilding(burg, target.id);
  }

  private findBuilding(burg: Burg, buildingId: string): BurgBuilding {
    const building = burg.downtime?.buildings.find(item => item.id === buildingId);
    if (!building) throw new Error(`Building ${buildingId} does not exist in burg ${burg.i}`);
    return building;
  }

  private findTeam(organization: BurgOrganization, teamInstanceId: string): BurgTeamInstance {
    const team = organization.teams.find(item => item.id === teamInstanceId);
    if (!team) throw new Error(`Team ${teamInstanceId} does not exist in organization ${organization.id}`);
    return team;
  }

  private findRoom(building: BurgBuilding, roomInstanceId: string): BurgRoomInstance {
    const room = building.rooms.find(item => item.id === roomInstanceId);
    if (!room) throw new Error(`Room ${roomInstanceId} does not exist in building ${building.id}`);
    return room;
  }

  private quantity(count: number): number {
    if (!Number.isInteger(count) || count < 1) throw new Error("The count must be a positive integer");
    return count;
  }
}

export const BurgDowntime = new BurgDowntimeModule();
