// Pathfinder 2e Kingmaker kingdom sheet; see docs/plans/kingdom-sheet.md and docs/architecture/kingdom-sheet.md
// Rules reference: docs/plans/kingmaker-kingdom-rules.md (Kingmaker Adventure Path Appendix 2)

export type KingdomAbility = "culture" | "economy" | "loyalty" | "stability";
export type KingdomSkill =
  | "agriculture"
  | "arts"
  | "boating"
  | "defense"
  | "engineering"
  | "exploration"
  | "folklore"
  | "industry"
  | "intrigue"
  | "magic"
  | "politics"
  | "scholarship"
  | "statecraft"
  | "trade"
  | "warfare"
  | "wilderness";
export type ProficiencyRank = "trained" | "expert" | "master" | "legendary";
export type RuinKind = "corruption" | "crime" | "decay" | "strife";
export type Commodity = "food" | "lumber" | "luxuries" | "ore" | "stone";
export type LeadershipRole =
  | "ruler"
  | "counselor"
  | "general"
  | "emissary"
  | "magister"
  | "treasurer"
  | "viceroy"
  | "warden";
export type HexTerrain = "mountains" | "swamps" | "forests" | "hills" | "plains";
export type TerrainFeature =
  | "bridge"
  | "farmland"
  | "freehold"
  | "landmark"
  | "refuge"
  | "resource"
  | "ruins"
  | "settlement"
  | "structure"
  | "workSite";
export type CharterId = "conquest" | "expansion" | "exploration" | "grant" | "open";
export type GovernmentId = "despotism" | "feudalism" | "oligarchy" | "republic" | "thaumocracy" | "yeomanry";
export type HeartlandId = "forest" | "swamp" | "hill" | "plain" | "lake" | "river" | "mountain" | "ruins";
export type ActivityStep =
  | "upkeep1"
  | "commerce1"
  | "commerce2"
  | "commerce3"
  | "commerce4"
  | "activity1"
  | "activity2"
  | "activity3";
export type ActivityTrait = "civic" | "commerce" | "leadership" | "region" | "upkeep" | "downtime" | "fortune";
export type SettlementType = "village" | "town" | "city" | "metropolis";
export type HexCommodity = "lumber" | "ore" | "stone";

export interface KingdomRuin {
  points: number; // Ruin points; overflow against the threshold raises the penalty
  threshold: number; // starts 10; +2 per Ruin Resistance pick
  penalty: number; // item penalty on the opposed ability's checks; min 0
}

export interface KingdomLeader {
  name: string;
  isPc: boolean;
  invested: boolean;
  missedDowntime?: boolean;
}

/** A bonus/penalty that expires at the given moment */
export interface TurnModifier {
  source: string;
  type: "circumstance" | "status" | "item";
  value: number;
  /** ability id, skill id, activity id or "all" */
  scope: string;
  until: "endOfTurn" | "endOfNextTurn" | "nextTurnStart";
}

export interface ActiveEvent {
  id: string;
  sinceTurn: number;
  data?: Record<string, number | boolean | string>;
}

/** A kingdom "hex": an FMG province of the state, with its derived terrain and improvements */
export interface KingdomProvince {
  /** `province:<id>` */
  id: string;
  name?: string;
  claimed: boolean;
  /** no hostile markers remain */
  cleared: boolean;
  terrain: HexTerrain;
  hasRiver: boolean;
  hasLake: boolean;
  feature?: TerrainFeature;
  featureLabel?: string;
  resourceCommodity?: HexCommodity;
  /** raw goods found here, by their Kingdom commodity */
  deposits?: { commodity: Commodity; goods: string[]; cells: number }[];
  improvements: string[];
  note?: string;
}

/** A kingdom's kingdom-level sheet, stored as `state.kingdom` */
export interface KingdomSheet {
  version: 1;
  name: string;
  /** Size is never stored: it is derived from the state's area (see Kingdom.size) */
  level: number;
  xp: number;
  charter?: CharterId;
  government?: GovernmentId;
  heartland?: HeartlandId;
  abilities: Record<KingdomAbility, number>;
  proficiencies: Partial<Record<KingdomSkill, ProficiencyRank>>;
  feats: string[];
  leaders: Partial<Record<LeadershipRole, KingdomLeader>>;
  fameInfamy: "fame" | "infamy";
  famePoints: number;
  rp: number;
  bonusDice: number;
  penaltyDice: number;
  commodities: Record<Commodity, number>;
  unrest: number;
  ruins: Record<RuinKind, KingdomRuin>;
  provinces: Record<string, KingdomProvince>;
  relations: { name: string; dc: number }[];
  tradeAgreements: string[];
  turn: number;
  phase: "upkeep" | "commerce" | "activity" | "event";
  turnFlags: Record<string, number | boolean | string>;
  modifiers: TurnModifier[];
  activeEvents: ActiveEvent[];
  /** claimed milestone ids, see MILESTONES in src/data/kingmaker.ts */
  milestones: string[];
  log: { turn: number; text: string }[];
}

/** A scalar consequence of an activity outcome, applied by the Kingdom effect interpreter */
export interface KingdomEffect {
  rp?: number;
  /** roll N Resource Dice and add them as RP */
  rpDice?: number;
  xp?: number;
  fame?: number;
  unrest?: number;
  /** signed dice, e.g. quell Unrest −1d6 */
  unrestRoll?: { sign: 1 | -1; dice: string };
  commodity?: { type: Commodity; amount?: number; dice?: string };
  commodityLoss?: { type: Commodity; amount?: number; dice?: string };
  /** bonus Resource Dice carried into the next turn */
  resourceDice?: number;
  ruin?: { kind: RuinKind | "choice"; amount?: number; dice?: string };
}

// --- Settlements (persisted on the burg as `burg.kingdom`) ---

export interface KingdomStructureInstance {
  id: string;
  /** key in STRUCTURES, src/data/kingmaker-structures.ts */
  structureId: string;
  grid: number;
  /** occupied lot indexes, 0..35 */
  lots: number[];
  damaged?: boolean;
  rubble?: boolean;
  /** wall or bridge side, for border infrastructure */
  border?: SettlementSide;
  builtTurn: number;
  /** guildhall / trade shop trade focus */
  focus?: string;
  /** optional link to a `burg.downtime.buildings` instance; both records stay independent */
  downtimeBuildingId?: string;
}

export type SettlementSide = "n" | "e" | "s" | "w";

export interface SettlementGrid {
  borders: { n: "land" | "water"; e: "land" | "water"; s: "land" | "water"; w: "land" | "water" };
  walls: { n?: boolean; e?: boolean; s?: boolean; w?: boolean };
  bridges: { n?: boolean; e?: boolean; s?: boolean; w?: boolean };
  infrastructure: { pavedStreets?: boolean; sewerSystem?: boolean; magicalStreetlamps?: boolean };
  /** 36 slots; structure instance id, "rubble" or null */
  lots: (string | null)[];
}

export interface KingdomSettlement {
  type: SettlementType;
  grids: SettlementGrid[];
  structures: KingdomStructureInstance[];
  /** builds paid for on a failure, retryable next turn without repaying */
  pendingBuilds?: PendingBuild[];
}

export interface PendingBuild {
  action: "build" | "repair" | "upgrade";
  /** structure being built, or the upgrade target */
  structureId: string;
  /** instance being repaired or upgraded */
  instanceId?: string;
  grid: number;
  lots: number[];
  skill?: KingdomSkill;
  border?: SettlementSide;
}
