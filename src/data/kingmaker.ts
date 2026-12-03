// Pathfinder 2e Kingmaker rule tables; reference: docs/plans/kingmaker-kingdom-rules.md
// All data, no logic. Warfare (Appendix 3) is intentionally out of scope.

import type {
  CharterId,
  Commodity,
  GovernmentId,
  HeartlandId,
  HexTerrain,
  KingdomAbility,
  KingdomSkill,
  LeadershipRole,
  ProficiencyRank,
  RuinKind,
  SettlementType
} from "@/types/kingdom";

export const KINGDOM_ABILITIES: readonly KingdomAbility[] = ["culture", "economy", "loyalty", "stability"];

export const ABILITY_LABELS: Record<KingdomAbility, string> = {
  culture: "Culture",
  economy: "Economy",
  loyalty: "Loyalty",
  stability: "Stability"
};

/** The Ruin that opposes each ability, in the same order */
export const ABILITY_RUINS: Record<KingdomAbility, RuinKind> = {
  culture: "corruption",
  economy: "crime",
  loyalty: "strife",
  stability: "decay"
};

export const COMMODITY_LABELS: Record<Commodity, string> = {
  food: "Food",
  lumber: "Lumber",
  luxuries: "Luxuries",
  ore: "Ore",
  stone: "Stone"
};

export const KINGDOM_SKILLS: Record<KingdomSkill, { ability: KingdomAbility; trainedOnly: string[] }> = {
  agriculture: { ability: "stability", trainedOnly: [] },
  arts: { ability: "culture", trainedOnly: ["Create a Masterpiece", "Repair Reputation (Corruption)"] },
  boating: { ability: "economy", trainedOnly: [] },
  defense: { ability: "stability", trainedOnly: [] },
  engineering: { ability: "stability", trainedOnly: ["Irrigation", "Repair Reputation (Decay)"] },
  exploration: { ability: "economy", trainedOnly: [] },
  folklore: { ability: "culture", trainedOnly: [] },
  industry: { ability: "economy", trainedOnly: ["Relocate Capital"] },
  intrigue: { ability: "loyalty", trainedOnly: ["Clandestine Business", "Repair Reputation (Strife)"] },
  magic: { ability: "culture", trainedOnly: ["Prognostication"] },
  politics: { ability: "loyalty", trainedOnly: [] },
  scholarship: { ability: "culture", trainedOnly: [] },
  statecraft: { ability: "loyalty", trainedOnly: ["Request Foreign Aid"] },
  trade: { ability: "economy", trainedOnly: ["Collect Taxes", "Manage Trade Agreements", "Repair Reputation (Crime)"] },
  warfare: { ability: "loyalty", trainedOnly: [] }, // Appendix 3 out of scope
  wilderness: { ability: "stability", trainedOnly: [] }
};

export const SKILL_LABELS: Record<KingdomSkill, string> = Object.fromEntries(
  Object.keys(KINGDOM_SKILLS).map(skill => [skill, skill[0].toUpperCase() + skill.slice(1)])
) as Record<KingdomSkill, string>;

/** At most 6 trained skills at level 1; rank gates by kingdom level */
export const PROFICIENCY_LIMITS = { maxTrainedAtLevel1: 6, expertFrom: 3, masterFrom: 7, legendaryFrom: 15 } as const;

export function proficiencyBonus(rank: ProficiencyRank | undefined, level: number): number {
  if (!rank) return 0;
  return level + 2;
}

export const CHARTERS: Record<
  CharterId,
  { name: string; boosts: KingdomAbility[]; freeBoosts: number; flaw: KingdomAbility | null; text: string }
> = {
  conquest: { name: "Conquest", boosts: ["loyalty"], freeBoosts: 1, flaw: "culture", text: "vs. Pitax" },
  expansion: { name: "Expansion", boosts: ["culture"], freeBoosts: 1, flaw: "stability", text: "ally of Restov" },
  exploration: {
    name: "Exploration",
    boosts: ["stability"],
    freeBoosts: 1,
    flaw: "economy",
    text: "border wilderness, taken on debt"
  },
  grant: { name: "Grant", boosts: ["economy"], freeBoosts: 1, flaw: "loyalty", text: "sponsor's citizens employed" },
  open: { name: "Open", boosts: [], freeBoosts: 1, flaw: null, text: "no sponsor, no flaw" }
};

export const GOVERNMENTS: Record<
  GovernmentId,
  { name: string; boosts: KingdomAbility[]; freeBoosts: number; skills: KingdomSkill[]; feat: string; text: string }
> = {
  despotism: {
    name: "Despotism",
    boosts: ["stability", "economy"],
    freeBoosts: 1,
    skills: ["intrigue", "warfare"],
    feat: "crushDissent",
    text: "Absolute rule by a single individual"
  },
  feudalism: {
    name: "Feudalism",
    boosts: ["stability", "culture"],
    freeBoosts: 1,
    skills: ["defense", "trade"],
    feat: "fortifiedFiefs",
    text: "Dynastic royal family with vassals and fiefdoms"
  },
  oligarchy: {
    name: "Oligarchy",
    boosts: ["loyalty", "economy"],
    freeBoosts: 1,
    skills: ["arts", "industry"],
    feat: "insiderTrading",
    text: "Rule by a council of influential leaders"
  },
  republic: {
    name: "Republic",
    boosts: ["stability", "loyalty"],
    freeBoosts: 1,
    skills: ["engineering", "politics"],
    feat: "pullTogether",
    text: "Elected representatives guide the nation"
  },
  thaumocracy: {
    name: "Thaumocracy",
    boosts: ["economy", "culture"],
    freeBoosts: 1,
    skills: ["folklore", "magic"],
    feat: "practicalMagic",
    text: "Governed by those most skilled in magic"
  },
  yeomanry: {
    name: "Yeomanry",
    boosts: ["loyalty", "culture"],
    freeBoosts: 1,
    skills: ["agriculture", "wilderness"],
    feat: "muddleThrough",
    text: "Decentralized rule by local leaders and citizens"
  }
};

/** FMG state form → suggested Kingmaker government */
export const FORM_TO_GOVERNMENT: Record<string, GovernmentId> = {
  Monarchy: "feudalism",
  Republic: "republic",
  Union: "oligarchy",
  Theocracy: "thaumocracy",
  Anarchy: "despotism"
};

export const HEARTLANDS: Record<HeartlandId, { name: string; boost: KingdomAbility; from: HexTerrain[] }> = {
  forest: { name: "Forest", boost: "culture", from: ["forests"] },
  swamp: { name: "Swamp", boost: "culture", from: ["swamps"] },
  hill: { name: "Hill", boost: "loyalty", from: ["hills"] },
  plain: { name: "Plain", boost: "loyalty", from: ["plains"] },
  lake: { name: "Lake", boost: "economy", from: [] },
  river: { name: "River", boost: "economy", from: [] },
  mountain: { name: "Mountain", boost: "stability", from: ["mountains"] },
  ruins: { name: "Ruins", boost: "stability", from: [] }
};

export interface SizeTier {
  min: number;
  max: number; // Infinity for the last tier
  nation: string;
  die: string;
  dcMod: number;
  storage: number;
}

/** Size tiers by Size (the number of claimed provinces) */
export const SIZE_TIERS: readonly SizeTier[] = [
  { min: 1, max: 9, nation: "Territory", die: "1d4", dcMod: 0, storage: 4 },
  { min: 10, max: 24, nation: "Province", die: "1d6", dcMod: 1, storage: 8 },
  { min: 25, max: 49, nation: "State", die: "1d8", dcMod: 2, storage: 12 },
  { min: 50, max: 99, nation: "Country", die: "1d10", dcMod: 3, storage: 16 },
  { min: 100, max: Infinity, nation: "Dominion", die: "1d12", dcMod: 4, storage: 20 }
];

export function sizeTier(size: number): SizeTier {
  return SIZE_TIERS.find(tier => size >= tier.min && size <= tier.max) ?? SIZE_TIERS[0];
}

/** Base Control DC by kingdom level, index 1..20 */
export const BASE_CONTROL_DC: readonly number[] = [
  0, 14, 15, 16, 18, 20, 22, 23, 24, 26, 27, 28, 30, 31, 32, 34, 35, 36, 38, 39, 40
];

export const ADVANCEMENT: Record<number, string[]> = {
  1: ["Charter, government, heartland", "Initial proficiencies", "Favored land", "Village construction"],
  2: ["Kingdom feat"],
  3: ["Town construction", "Skill increase"],
  4: ["Expansion expert", "Fine living", "Kingdom feat"],
  5: ["Ability boosts", "Ruin resistance", "Skill increase"],
  6: ["Kingdom feat"],
  7: ["Skill increase"],
  8: ["Experienced leadership +2", "Kingdom feat", "Ruin resistance"],
  9: ["Expansion expert (Claim Hex 3×/turn)", "City construction", "Skill increase"],
  10: ["Ability boosts", "Kingdom feat", "Life of luxury"],
  11: ["Ruin resistance", "Skill increase"],
  12: ["Civic planning", "Kingdom feat"],
  13: ["Skill increase"],
  14: ["Kingdom feat", "Ruin resistance"],
  15: ["Ability boosts", "Metropolis construction", "Skill increase"],
  16: ["Experienced leadership +3", "Kingdom feat"],
  17: ["Ruin resistance", "Skill increase"],
  18: ["Kingdom feat"],
  19: ["Skill increase"],
  20: ["Ability boosts", "Envy of the world", "Kingdom feat", "Ruin resistance"]
};

export const LEADERSHIP_ROLES: Record<
  LeadershipRole,
  { name: string; ability: KingdomAbility; vacancy: string; affinity: KingdomSkill; skillPick: KingdomSkill[] }
> = {
  ruler: {
    name: "Ruler",
    ability: "loyalty",
    vacancy: "−1 to all checks (stacks); +1d4 Unrest at turn start; Control DC +2",
    affinity: "politics",
    skillPick: ["statecraft", "politics", "exploration", "intrigue"]
  },
  counselor: {
    name: "Counselor",
    ability: "culture",
    vacancy: "−1 to all Culture-based checks",
    affinity: "politics",
    skillPick: ["arts", "scholarship", "folklore"]
  },
  general: {
    name: "General",
    ability: "stability",
    vacancy: "−4 to Warfare activities",
    affinity: "warfare",
    skillPick: ["defense", "wilderness"]
  },
  emissary: {
    name: "Emissary",
    ability: "loyalty",
    vacancy: "−1 to all Loyalty-based checks",
    affinity: "intrigue",
    skillPick: ["intrigue", "statecraft"]
  },
  magister: {
    name: "Magister",
    ability: "culture",
    vacancy: "−4 to Warfare activities",
    affinity: "statecraft",
    skillPick: ["magic", "folklore"]
  },
  treasurer: {
    name: "Treasurer",
    ability: "economy",
    vacancy: "−1 to all Economy-based checks",
    affinity: "intrigue",
    skillPick: ["trade", "industry"]
  },
  viceroy: {
    name: "Viceroy",
    ability: "economy",
    vacancy: "−1 to Stability-based checks",
    affinity: "statecraft",
    skillPick: ["engineering", "industry", "exploration"]
  },
  warden: {
    name: "Warden",
    ability: "stability",
    vacancy: "−4 to Region activities",
    affinity: "warfare",
    skillPick: ["wilderness", "defense", "exploration"]
  }
};

/** The four roles suggested as invested at creation: one status bonus per ability */
export const DEFAULT_INVESTED: readonly LeadershipRole[] = ["ruler", "counselor", "general", "treasurer"];

export interface KingdomFeatDef {
  id: string;
  name: string;
  level: number;
  prerequisites: string;
  text: string;
}

export const KINGDOM_FEATS: readonly KingdomFeatDef[] = [
  {
    id: "civilService",
    name: "Civil Service",
    level: 1,
    prerequisites: "—",
    text: "One role's vacancy penalty no longer applies (changeable via New Leadership); +2 status to New Leadership"
  },
  {
    id: "cooperativeLeadership",
    name: "Cooperative Leadership",
    level: 1,
    prerequisites: "—",
    text: "Focused Attention aid bonus +3; at 11: aided critical failure → failure, failure → success if expert+"
  },
  {
    id: "crushDissent",
    name: "Crush Dissent",
    level: 1,
    prerequisites: "trained in Warfare",
    text: "Once/turn when gaining Unrest: basic Warfare check cancels it (critical failure doubles); +1 status vs. internal-strife events"
  },
  {
    id: "endureAnarchy",
    name: "Endure Anarchy",
    level: 3,
    prerequisites: "Loyalty 14",
    text: "Unrest-reducing activities reduce an extra 1 when Unrest ≥ 6; anarchy at 24 instead of 20"
  },
  {
    id: "fameAndFortune",
    name: "Fame and Fortune",
    level: 11,
    prerequisites: "—",
    text: "Critical success on a Kingdom check during the Activity phase → +1 bonus Resource Die next turn"
  },
  {
    id: "fortifiedFiefs",
    name: "Fortified Fiefs",
    level: 1,
    prerequisites: "trained in Defense",
    text: "+2 circumstance to Fortify Hex and building/repairing Barracks, Castle, Garrison, Keep, walls; +1 status on checks during events attacking settlement defenses"
  },
  {
    id: "freeAndFair",
    name: "Free and Fair",
    level: 7,
    prerequisites: "—",
    text: "+2 circumstance to Loyalty checks in New Leadership / Pledge of Fealty; on a failure there spend 2 RP to reroll without the bonus (fortune)"
  },
  {
    id: "insiderTrading",
    name: "Insider Trading",
    level: 1,
    prerequisites: "trained in Industry",
    text: "+1 status to Establish Work Site, Establish Trade Agreement, Trade Commodities; +1 bonus Resource Die every turn"
  },
  {
    id: "inspiringEntertainment",
    name: "Inspiring Entertainment",
    level: 3,
    prerequisites: "Culture 14",
    text: "Unrest checks may use Culture instead of Loyalty; +2 status to Culture checks while Unrest ≥ 1"
  },
  {
    id: "kingdomAssurance",
    name: "Kingdom Assurance",
    level: 1,
    prerequisites: "trained in at least 3 skills",
    text: "Choose a trained skill: once/turn take 10 + proficiency bonus instead of rolling (no other modifiers). Repeatable"
  },
  {
    id: "liquidateResources",
    name: "Liquidate Resources",
    level: 3,
    prerequisites: "Economy 14",
    text: "First time per turn a forced RP expense would hit 0: keep 1 RP and treat as paid; next turn roll 4 fewer Resource Dice"
  },
  {
    id: "muddleThrough",
    name: "Muddle Through",
    level: 1,
    prerequisites: "trained in Wilderness",
    text: "Two Ruin thresholds +1, one +2"
  },
  {
    id: "practicalMagic",
    name: "Practical Magic",
    level: 1,
    prerequisites: "trained in Magic",
    text: "+1 status to Magic; Magic may substitute for Engineering; Hire Adventurers costs 1 RP"
  },
  {
    id: "pullTogether",
    name: "Pull Together",
    level: 1,
    prerequisites: "trained in Politics",
    text: "Once/turn on a Kingdom critical failure: DC 11 flat check turns it into a failure; +5 per use, −1 per unused turn (min 11)"
  },
  {
    id: "qualityOfLife",
    name: "Quality of Life",
    level: 7,
    prerequisites: "—",
    text: "First Luxuries gain each turn +1; settlements count +1 level for magic items sold"
  },
  {
    id: "quickRecovery",
    name: "Quick Recovery",
    level: 3,
    prerequisites: "Stability 14",
    text: "+4 status to checks ending ongoing harmful events"
  },
  {
    id: "skillTraining",
    name: "Skill Training",
    level: 1,
    prerequisites: "—",
    text: "Trained rank in a new Kingdom skill. Repeatable"
  }
];

export interface MilestoneDef {
  id: string;
  xp: number;
  label: string;
}

export const MILESTONES: readonly MilestoneDef[] = [
  { id: "firstLandmark", xp: 40, label: "Claim your first Landmark" },
  { id: "firstRefuge", xp: 40, label: "Claim your first Refuge" },
  { id: "firstVillage", xp: 40, label: "Establish your first village" },
  { id: "size10", xp: 40, label: "Reach kingdom Size 10" },
  { id: "firstRelations", xp: 60, label: "Establish diplomatic relations for the first time" },
  { id: "firstTown", xp: 60, label: "Expand a village into your first town" },
  { id: "allRolesAssigned", xp: 60, label: "All eight leadership roles are assigned" },
  { id: "size25", xp: 60, label: "Reach kingdom Size 25" },
  { id: "firstTradeAgreement", xp: 80, label: "Establish your first trade agreement" },
  { id: "firstCity", xp: 80, label: "Expand a town into your first city" },
  { id: "size50", xp: 80, label: "Reach kingdom Size 50" },
  { id: "spend100Rp", xp: 80, label: "Spend 100 RP during a Kingdom turn" },
  { id: "firstMetropolis", xp: 120, label: "Expand a city into your first metropolis" },
  { id: "size100", xp: 120, label: "Reach kingdom Size 100" }
];

/** RP cost by the hex's most inhospitable terrain (Building on Rough Terrain) */
export const TERRAIN_RP_COST: Record<HexTerrain, number> = {
  mountains: 12,
  swamps: 8,
  forests: 4,
  hills: 2,
  plains: 1
};

/** Unrest tiers: minimum Unrest → status penalty to all kingdom checks */
export const UNREST_TIERS: readonly { min: number; penalty: number }[] = [
  { min: 15, penalty: -4 },
  { min: 10, penalty: -3 },
  { min: 5, penalty: -2 },
  { min: 1, penalty: -1 }
];

export function unrestPenalty(unrest: number): number {
  return UNREST_TIERS.find(tier => unrest >= tier.min)?.penalty ?? 0;
}

export const ANARCHY_UNREST = 20;

export interface SettlementTypeDef {
  name: string;
  minLevel: number; // kingdom level
  blocks: string;
  maxPopulation: number; // 0 = unlimited
  consumption: number;
  maxItemBonus: number;
  influence: number; // hexes
}

export const SETTLEMENT_TYPES: Record<SettlementType, SettlementTypeDef> = {
  village: {
    name: "Village",
    minLevel: 1,
    blocks: "1",
    maxPopulation: 400,
    consumption: 1,
    maxItemBonus: 1,
    influence: 0
  },
  town: {
    name: "Town",
    minLevel: 3,
    blocks: "2–4",
    maxPopulation: 2000,
    consumption: 2,
    maxItemBonus: 1,
    influence: 1
  },
  city: { name: "City", minLevel: 9, blocks: "9", maxPopulation: 25000, consumption: 4, maxItemBonus: 2, influence: 2 },
  metropolis: {
    name: "Metropolis",
    minLevel: 15,
    blocks: "10+",
    maxPopulation: 0,
    consumption: 6,
    maxItemBonus: 3,
    influence: 3
  }
};

export function settlementTypeByPopulation(people: number): SettlementType {
  if (people <= SETTLEMENT_TYPES.village.maxPopulation) return "village";
  if (people <= SETTLEMENT_TYPES.town.maxPopulation) return "town";
  if (people <= SETTLEMENT_TYPES.city.maxPopulation) return "city";
  return "metropolis";
}

/** Kingmaker negotiation DCs (±2 for friendly/antagonistic play) */
export const NEGOTIATION_DCS: readonly { name: string; dc: number }[] = [
  { name: "Candlemere Lizardfolk", dc: 22 },
  { name: "Fort Drelev", dc: 30 },
  { name: "Greengripe", dc: 24 },
  { name: "M'botuu", dc: 32 },
  { name: "Nomen Centaurs", dc: 26 },
  { name: "Pitax", dc: 28 },
  { name: "Rostland", dc: 15 },
  { name: "Sootscale Kobolds", dc: 20 },
  { name: "Tiger Lords", dc: 36 },
  { name: "Tok-Nikrat", dc: 18 },
  { name: "Varnhold", dc: 12 }
];

// --- FMG marker type → Kingmaker terrain feature ---

export const LANDMARK_MARKER_TYPES: readonly string[] = [
  "statues",
  "statue",
  "sacred-mountains",
  "sacred-forests",
  "sacred-pineries",
  "sacred-palm-groves",
  "volcanoes",
  "volcano",
  "waterfalls",
  "waterfall",
  "hot-springs",
  "mirage"
];

export const RUINS_MARKER_TYPES: readonly string[] = [
  "ruins",
  "ruin",
  "dungeons",
  "dungeon",
  "necropolises",
  "necropolis",
  "disturbed-burials",
  "disturbed-burial"
];

export const REFUGE_MARKER_TYPES: readonly string[] = ["caves", "cave"];

export const STRUCTURE_MARKER_TYPES: readonly string[] = [
  "guild-halls",
  "guild-hall",
  "lighthouses",
  "lighthouse",
  "merchant-houses",
  "merchant-house",
  "customs-houses",
  "customs-house",
  "inns",
  "inn",
  "libraries",
  "library"
];

export const BRIDGE_MARKER_TYPES: readonly string[] = ["bridges", "bridge"];

/** Hostile markers that must be removed before a hex counts as cleared */
export const HOSTILE_MARKER_TYPES: readonly string[] = [
  "brigands",
  "brigand",
  "bandits",
  "bandit",
  "highwaymen",
  "robbers",
  "pirates",
  "pirate",
  "hill-monsters",
  "hill-monster",
  "lake-monsters",
  "lake-monster",
  "sea-monsters",
  "sea-monster",
  "monsters",
  "monster",
  "rifts",
  "rift",
  "encounters"
];

export const FEATURE_LABELS: Record<string, string> = {
  bridge: "Bridge",
  farmland: "Farmland",
  freehold: "Freehold",
  landmark: "Landmark",
  refuge: "Refuge",
  resource: "Resource",
  ruins: "Ruins",
  settlement: "Settlement",
  structure: "Structure",
  workSite: "Work Site"
};

/** FMG good name (lowercase) → commodity produced by a Work Site there */
export const RAW_GOOD_COMMODITY: Record<string, Commodity | "lumber" | "ore" | "stone"> = {
  wood: "lumber",
  mahogany: "lumber",
  stone: "stone",
  marble: "stone",
  clay: "stone",
  "white sand": "stone",
  iron: "ore",
  copper: "ore",
  tin: "ore",
  silver: "ore",
  gold: "ore",
  saltpeter: "ore",
  coal: "ore",
  oil: "ore"
};
