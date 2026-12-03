// Pathfinder 1e downtime state and catalog shapes. See docs/plans/pathfinder-burg-organizations.md

export type DowntimeCapitalType = "gp" | "goods" | "influence" | "labor" | "magic";

/** Create cost of a room, team, building or organization, in capital. */
export interface DowntimeCapitalCost {
  goods: number;
  influence: number;
  labor: number;
  magic: number;
  gp: number;
}

/** A settlement's saved stock of the five Pathfinder capital types. */
export interface DowntimeCapitalPool {
  gp: number;
  goods: number;
  influence: number;
  labor: number;
  magic: number;
}

export interface BurgRoomInstance {
  id: string;
  roomId: string;
  customName?: string;
  targetCapital: DowntimeCapitalType;
  private?: boolean;
  furnished?: boolean;
  fortified?: boolean;
  broken?: boolean;
}

export interface BurgManagerAssignment {
  id: string;
  managerId: string;
  customName?: string;
  wageGp?: number;
  active: boolean;
}

export type PfVehicleKind = "ship" | "caravan";
export type BurgVehicleStatus = "docked" | "traveling" | "away";

export interface BurgVehicle {
  kind: PfVehicleKind;
  status: BurgVehicleStatus;
  currentBurgId?: number;
}

export interface BurgBuilding {
  id: string;
  name: string;
  templateId?: string;
  rooms: BurgRoomInstance[];
  private?: boolean;
  broken?: boolean;
  managers?: BurgManagerAssignment[];
  vehicle?: BurgVehicle;
  note?: string;
}

export interface DowntimeOrganizationRef {
  burgId: number;
  organizationId: string;
}

export interface BurgTeamInstance {
  id: string;
  teamId: string;
  customName?: string;
  targetCapital: DowntimeCapitalType;
  private?: boolean;
}

export interface BurgOrganization {
  id: string;
  name: string;
  templateId?: string;
  teams: BurgTeamInstance[];
  buildingIds: string[];
  parent?: DowntimeOrganizationRef;
  private?: boolean;
  syncToEconomy?: boolean;
  treasury?: DowntimeCapitalPool;
  managers?: BurgManagerAssignment[];
  note?: string;
}

/** The downtime state stored on `Burg.downtime`. */
export interface BurgDowntimeState {
  organizations: BurgOrganization[];
  buildings: BurgBuilding[];
  capital?: DowntimeCapitalPool;
}

export interface PfTeamDef {
  id: string;
  name: string;
  earningsTypes: readonly DowntimeCapitalType[];
  earningsBonus: number;
  createCost: DowntimeCapitalCost;
  timeDays: number;
  sizePeople: number;
  minLevel: number;
  /** Upper bound when the source gives a level range (Bureaucrats 1–3). */
  maxLevel?: number;
  upgradesFrom: readonly string[];
  upgradesTo: readonly string[];
  description: string;
}

export interface PfManagerDef {
  id: string;
  name: string;
  wageGp: number;
  skills: readonly string[];
  recommendedBuildingIds: readonly string[];
  recommendedOrgIds: readonly string[];
  description: string;
}

export interface PfTeamRecipe {
  teamId: string;
  count: number;
}

export interface PfOrganizationDef {
  id: string;
  name: string;
  createCost: DowntimeCapitalCost;
  teams: readonly PfTeamRecipe[];
  recommendedBuildingIds: readonly string[];
  description: string;
}

export interface PfRoomDef {
  id: string;
  name: string;
  /** Empty when the room earns nothing; all five when it earns any capital. */
  earningsTypes: readonly DowntimeCapitalType[];
  earningsBonus: number;
  createCost: DowntimeCapitalCost;
  timeDays: number;
  sizeMin?: number;
  sizeMax?: number;
  upgradesFrom: readonly string[];
  upgradesTo: readonly string[];
  benefit?: string;
  /** People, users or creatures the room can serve, when the room states one. */
  capacity?: string;
  /** Earns the linked building's primary capital type (Bell Tower, Courtyard, Storefront). */
  buildingCapital?: boolean;
  /** Furnishings or Fortification: augments another room instead of standing alone. */
  augmentation?: boolean;
}

export interface PfBuildingRoom {
  roomId: string;
  count: number;
  furnished?: boolean;
  fortified?: boolean;
}

export interface PfBuildingDef {
  id: string;
  name: string;
  description: string;
  rooms: readonly PfBuildingRoom[];
  referenceCost: DowntimeCapitalCost;
  /** Absent for fixed structures; ships and caravans carry a vehicle kind. */
  vehicleKind?: PfVehicleKind;
}

/** One modifier a team or room adds to a capital check. */
export interface DowntimeContribution {
  source: "team" | "room";
  sourceId: string;
  name: string;
  capitalType: DowntimeCapitalType;
  modifier: number;
  /** The bonus before synergy, broken and private adjustments. */
  baseBonus: number;
}

/** Take-10 output for one capital type. */
export interface DowntimeCapitalEarnings {
  capitalType: DowntimeCapitalType;
  modifier: number;
  /** gp per day for gp; capital points per day otherwise. */
  take10: number;
  /** gp paid for earned capital points; 0 for gp. */
  earnedCost: number;
}

export interface DowntimeOrganizationBreakdown {
  organizationId: string;
  name: string;
  teamCount: number;
  headcount: number;
  hasBuilding: boolean;
  buildingIds: string[];
  contributions: DowntimeContribution[];
  modifiers: DowntimeCapitalPool;
  earnings: DowntimeCapitalEarnings[];
  take10GpPerDay: number;
  dailyManagerWageGp: number;
  netTake10GpPerDay: number;
  attritionStatus: "protected" | "unmanaged";
}

export interface DowntimeBuildingBreakdown {
  buildingId: string;
  name: string;
  roomCount: number;
  linkedOrganizationIds: string[];
  contributions: DowntimeContribution[];
  modifiers: DowntimeCapitalPool;
  earnings: DowntimeCapitalEarnings[];
  take10GpPerDay: number;
  dailyManagerWageGp: number;
  netTake10GpPerDay: number;
  attritionStatus: "protected" | "unmanaged";
}

export interface DowntimeBurgBreakdown {
  organizations: DowntimeOrganizationBreakdown[];
  buildings: DowntimeBuildingBreakdown[];
  contributions: DowntimeContribution[];
  modifiers: DowntimeCapitalPool;
  earnings: DowntimeCapitalEarnings[];
  take10GpPerDay: number;
  dailyManagerWageGp: number;
  netTake10GpPerDay: number;
  attritionStatus: "protected" | "unmanaged";
  teamCount: number;
  headcount: number;
}

/** Capital and time owed when upgrading a team or room. */
export interface DowntimeUpgradeDelta {
  createCost: DowntimeCapitalCost;
  timeDays: number;
}

/** One day's capital check, Take 10 or rolled. */
export interface DowntimeCheckResult {
  capitalType: DowntimeCapitalType;
  roll: number;
  modifier: number;
  total: number;
  /** gp or capital points earned. */
  earned: number;
  /** gp paid for earned capital points; 0 for gp. */
  earnedCost: number;
}
