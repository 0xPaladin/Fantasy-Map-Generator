// Pathfinder 2e Kingmaker settlement structures; reference: docs/plans/kingmaker-settlements-structures.md
// Condensed from the Kingmaker Adventure Path (AoN KMStructures IDs 1–77; 75 does not exist).

import type { Commodity, KingdomSkill, ProficiencyRank, RuinKind } from "@/types/kingdom";

export type StructureTrait = "building" | "yard" | "infrastructure" | "edifice" | "residential" | "famous" | "infamous";

export interface StructureDef {
  id: string;
  aoNId: number;
  name: string;
  /** minimum kingdom level */
  level: number;
  traits: StructureTrait[];
  /** contiguous lots in one block; 0 for Infrastructure */
  lots: number;
  cost: { rp: number; lumber?: number; luxuries?: number; ore?: number; stone?: number };
  construction: { skills: KingdomSkill[]; rank: ProficiencyRank | "untrained"; dc: number };
  upgradeFrom?: string[];
  upgradeTo?: string[];
  itemBonus?: { bonus: number; targets: string };
  ruin?: { kind: RuinKind | "any"; points: number };
  effects: string;
  flags?: {
    /** Unrest reduced the first time one is built each turn, e.g. "1", "1d4" */
    firstBuildUnrest?: string;
    /** +1 max capacity of the commodity per structure built */
    capacity?: { commodity: Commodity; amount: number };
    /** settlement Consumption change */
    consumption?: number;
    /** settlement level +N for items sold, stacks up to 3 */
    settlementLevel?: number;
    /** in the capital: 3 Leadership activities per PC leader */
    capitalLeadership?: boolean;
    requiresWaterBorder?: boolean;
    /** cannot share a block with any Residential structure */
    noResidentialBlock?: boolean;
    /** block must also contain one of these structure ids */
    blockRequires?: string[];
    /** settlement without this or another such structure: level −2 for purchases */
    purchaseAccess?: boolean;
    /** settlement level +N for purchases, stacks */
    purchaseLevel?: number;
    /** reduced Unrest from dangerous settlement events, per structure (max 4) */
    eventUnrestReduce?: number;
    /** infrastructure that sets a grid checkbox instead of occupying lots */
    infrastructure?: "pavedStreets" | "sewerSystem" | "magicalStreetlamps";
    /** border infrastructure: a wall on any side, or a bridge on a water side */
    border?: "wall" | "bridge";
    /** only buildable in the kingdom capital (Palace) */
    capitalOnly?: boolean;
  };
  source?: "companion";
  note?: string;
}

const S = (structure: StructureDef): StructureDef => structure;

export const STRUCTURES: readonly StructureDef[] = [
  S({
    id: "academy",
    aoNId: 1,
    name: "Academy",
    level: 10,
    traits: ["building", "edifice"],
    lots: 2,
    cost: { rp: 52, lumber: 12, luxuries: 6, stone: 12 },
    construction: { skills: ["scholarship"], rank: "expert", dc: 27 },
    upgradeFrom: ["library"],
    upgradeTo: ["militaryAcademy", "university"],
    itemBonus: { bonus: 2, targets: "Creative Solution" },
    effects: "+2 item to Recall Knowledge (Investigate), Researching and Decipher Writing"
  }),
  S({
    id: "alchemyLaboratory",
    aoNId: 2,
    name: "Alchemy Laboratory",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 18, ore: 2, stone: 5 },
    construction: { skills: ["industry"], rank: "trained", dc: 16 },
    itemBonus: { bonus: 1, targets: "Demolish" },
    effects: "Settlement level +1 for alchemical items (stacks ×3); +1 item to Identify Alchemy",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "arcanistsTower",
    aoNId: 3,
    name: "Arcanist's Tower",
    level: 5,
    traits: ["building"],
    lots: 1,
    cost: { rp: 30, ore: 6 },
    construction: { skills: ["magic"], rank: "trained", dc: 20 },
    itemBonus: { bonus: 1, targets: "Quell Unrest (Magic)" },
    effects: "Settlement level +1 for arcane items (stacks ×3); +1 item to Borrow an Arcane Spell / Learn a Spell",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "arena",
    aoNId: 4,
    name: "Arena",
    level: 9,
    traits: ["edifice", "yard"],
    lots: 4,
    cost: { rp: 40, lumber: 6, stone: 12 },
    construction: { skills: ["warfare"], rank: "expert", dc: 26 },
    upgradeTo: ["gladiatorialArena"],
    itemBonus: { bonus: 2, targets: "Celebrate Holiday; Quell Unrest (Warfare)" },
    effects: "Retrain combat feats in 5 days"
  }),
  S({
    id: "bank",
    aoNId: 5,
    name: "Bank",
    level: 5,
    traits: ["building"],
    lots: 1,
    cost: { rp: 28, ore: 4, stone: 6 },
    construction: { skills: ["trade"], rank: "trained", dc: 20 },
    itemBonus: { bonus: 1, targets: "Tap Treasury" },
    effects: "Capital Investment only within influence of a settlement with a Bank"
  }),
  S({
    id: "barracks",
    aoNId: 6,
    name: "Barracks",
    level: 3,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 6, lumber: 2, stone: 1 },
    construction: { skills: ["defense"], rank: "untrained", dc: 16 },
    upgradeTo: ["garrison"],
    itemBonus: { bonus: 1, targets: "Garrison/Recover/Recruit Army (Appendix 3)" },
    effects: "First barracks in any settlement: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "brewery",
    aoNId: 7,
    name: "Brewery",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 6, lumber: 2 },
    construction: { skills: ["agriculture"], rank: "untrained", dc: 15 },
    itemBonus: { bonus: 1, targets: "Establish Trade Agreement" },
    effects: "On build: Unrest −1 if fewer than 4 breweries in the settlement"
  }),
  S({
    id: "bridge",
    aoNId: 8,
    name: "Bridge",
    level: 2,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 6, lumber: 1 },
    construction: { skills: ["engineering"], rank: "untrained", dc: 16 },
    effects:
      "Water Borders only (1 Lumber or 1 Stone). Restores island influence, negates the island Trade penalty, eases crossing; check the Bridge box on one Water Border",
    flags: { requiresWaterBorder: true, border: "bridge" }
  }),
  S({
    id: "castle",
    aoNId: 9,
    name: "Castle",
    level: 9,
    traits: ["building", "edifice", "famous", "infamous"],
    lots: 4,
    cost: { rp: 54, lumber: 12, stone: 12 },
    construction: { skills: ["defense", "industry", "magic", "statecraft"], rank: "expert", dc: 26 },
    upgradeFrom: ["townHall"],
    upgradeTo: ["palace"],
    itemBonus: {
      bonus: 2,
      targets: "New Leadership, Pledge of Fealty, Send Diplomatic Envoy; Garrison/Recover/Recruit Army"
    },
    effects: "First castle each turn: Unrest −1d4. In the capital: 3 Leadership activities per PC leader",
    flags: { firstBuildUnrest: "1d4", capitalLeadership: true }
  }),
  S({
    id: "cathedral",
    aoNId: 10,
    name: "Cathedral",
    level: 15,
    traits: ["building", "edifice", "famous", "infamous"],
    lots: 4,
    cost: { rp: 58, lumber: 20, stone: 20 },
    construction: { skills: ["folklore"], rank: "master", dc: 34 },
    upgradeFrom: ["temple"],
    itemBonus: { bonus: 3, targets: "Celebrate Holiday, Provide Care, Repair Reputation (Corruption)" },
    effects:
      "First each turn: Unrest −4. +3 item to faith Recall Knowledge/Researching. Settlement level +3 for divine items (not with Shrine/Temple)",
    flags: { firstBuildUnrest: "4", settlementLevel: 3 }
  }),
  S({
    id: "cemetery",
    aoNId: 11,
    name: "Cemetery",
    level: 1,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 4, stone: 1 },
    construction: { skills: ["folklore"], rank: "untrained", dc: 15 },
    effects: "Unrest from dangerous settlement events there reduced by 1 per cemetery (max 4)",
    flags: { eventUnrestReduce: 1 }
  }),
  S({
    id: "constructionYard",
    aoNId: 12,
    name: "Construction Yard",
    level: 10,
    traits: ["yard"],
    lots: 4,
    cost: { rp: 40, lumber: 10, stone: 10 },
    construction: { skills: ["engineering"], rank: "untrained", dc: 27 },
    itemBonus: { bonus: 1, targets: "Build Structure; Repair Reputation (Decay)" },
    effects: "—"
  }),
  S({
    id: "dump",
    aoNId: 13,
    name: "Dump",
    level: 2,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 4 },
    construction: { skills: ["industry"], rank: "untrained", dc: 16 },
    itemBonus: { bonus: 1, targets: "Demolish" },
    effects: "Some events worsen without a dump; cannot share a block with Residential",
    flags: { noResidentialBlock: true }
  }),
  S({
    id: "embassy",
    aoNId: 14,
    name: "Embassy",
    level: 8,
    traits: ["building"],
    lots: 2,
    cost: { rp: 26, lumber: 10, luxuries: 6, stone: 4 },
    construction: { skills: ["politics"], rank: "untrained", dc: 24 },
    itemBonus: { bonus: 1, targets: "Send Diplomatic Envoy, Request Foreign Aid" },
    effects: "—"
  }),
  S({
    id: "festivalHall",
    aoNId: 15,
    name: "Festival Hall",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 7, lumber: 3 },
    construction: { skills: ["arts"], rank: "untrained", dc: 18 },
    upgradeTo: ["theater"],
    itemBonus: { bonus: 1, targets: "Celebrate Holiday" },
    effects: "—"
  }),
  S({
    id: "foundry",
    aoNId: 16,
    name: "Foundry",
    level: 3,
    traits: ["building"],
    lots: 2,
    cost: { rp: 16, lumber: 5, ore: 2, stone: 3 },
    construction: { skills: ["industry"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Establish Work Site (mine)" },
    effects: "+1 max Ore capacity each; cannot share a block with Residential",
    flags: { capacity: { commodity: "ore", amount: 1 }, noResidentialBlock: true }
  }),
  S({
    id: "garrison",
    aoNId: 17,
    name: "Garrison",
    level: 5,
    traits: ["building", "residential"],
    lots: 2,
    cost: { rp: 28, lumber: 6, stone: 3 },
    construction: { skills: ["warfare"], rank: "trained", dc: 20 },
    upgradeFrom: ["barracks"],
    itemBonus: { bonus: 1, targets: "Outfit Army, Train Army (Appendix 3)" },
    effects: "On build: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "generalStore",
    aoNId: 18,
    name: "General Store",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 8, lumber: 1 },
    construction: { skills: ["trade"], rank: "untrained", dc: 15 },
    upgradeTo: ["luxuryStore", "marketplace"],
    effects: "Without a General Store or Marketplace: settlement level −2 for purchases",
    flags: { purchaseAccess: true }
  }),
  S({
    id: "granary",
    aoNId: 19,
    name: "Granary",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 12, lumber: 2 },
    construction: { skills: ["agriculture"], rank: "untrained", dc: 15 },
    effects: "+1 max Food capacity each",
    flags: { capacity: { commodity: "food", amount: 1 } }
  }),
  S({
    id: "guildhall",
    aoNId: 20,
    name: "Guildhall",
    level: 5,
    traits: ["building"],
    lots: 2,
    cost: { rp: 34, lumber: 8 },
    construction: { skills: ["trade"], rank: "expert", dc: 20 },
    upgradeFrom: ["tradeShop"],
    itemBonus: { bonus: 1, targets: "Economy checks of its trade focus" },
    effects: "Pick a trade; +1 item to related Earn Income / Repair"
  }),
  S({
    id: "herbalist",
    aoNId: 21,
    name: "Herbalist",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 10, lumber: 1 },
    construction: { skills: ["wilderness"], rank: "untrained", dc: 15 },
    upgradeTo: ["hospital"],
    itemBonus: { bonus: 1, targets: "Provide Care" },
    effects: "—"
  }),
  S({
    id: "hospital",
    aoNId: 22,
    name: "Hospital",
    level: 9,
    traits: ["building"],
    lots: 2,
    cost: { rp: 30, lumber: 10, stone: 6 },
    construction: { skills: ["defense"], rank: "expert", dc: 26 },
    upgradeFrom: ["herbalist"],
    itemBonus: { bonus: 1, targets: "Provide Care, Quell Unrest" },
    effects: "+2 item to Treat Disease / Treat Wounds"
  }),
  S({
    id: "houses",
    aoNId: 23,
    name: "Houses",
    level: 1,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 3, lumber: 1 },
    construction: { skills: ["industry"], rank: "untrained", dc: 15 },
    upgradeFrom: ["tenement"],
    upgradeTo: ["mansion", "orphanage"],
    effects: "First houses each turn: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "illicitMarket",
    aoNId: 24,
    name: "Illicit Market",
    level: 6,
    traits: ["building", "infamous"],
    lots: 1,
    cost: { rp: 50, lumber: 5 },
    construction: { skills: ["intrigue"], rank: "trained", dc: 22 },
    itemBonus: { bonus: 1, targets: "Clandestine Business" },
    ruin: { kind: "crime", points: 1 },
    effects: "Settlement level +1 for items (stacks ×3)",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "inn",
    aoNId: 25,
    name: "Inn",
    level: 1,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 10, lumber: 2 },
    construction: { skills: ["trade"], rank: "untrained", dc: 15 },
    itemBonus: { bonus: 1, targets: "Hire Adventurers" },
    effects: "—"
  }),
  S({
    id: "jail",
    aoNId: 26,
    name: "Jail",
    level: 2,
    traits: ["building"],
    lots: 1,
    cost: { rp: 14, lumber: 4, ore: 2, stone: 4 },
    construction: { skills: ["defense"], rank: "untrained", dc: 16 },
    itemBonus: { bonus: 1, targets: "Quell Unrest (Intrigue)" },
    effects: "First jail each turn: Crime −1"
  }),
  S({
    id: "keep",
    aoNId: 27,
    name: "Keep",
    level: 3,
    traits: ["building", "edifice"],
    lots: 2,
    cost: { rp: 32, lumber: 8, stone: 8 },
    construction: { skills: ["defense"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Deploy/Garrison/Train Army (Appendix 3)" },
    effects: "First keep each turn: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "library",
    aoNId: 28,
    name: "Library",
    level: 2,
    traits: ["building"],
    lots: 1,
    cost: { rp: 6, lumber: 4, stone: 2 },
    construction: { skills: ["scholarship"], rank: "trained", dc: 16 },
    upgradeTo: ["academy"],
    itemBonus: { bonus: 1, targets: "Rest and Relax (Scholarship)" },
    effects: "+1 item to Recall Knowledge (Investigate), Researching, Decipher Writing"
  }),
  S({
    id: "lumberyard",
    aoNId: 29,
    name: "Lumberyard",
    level: 3,
    traits: ["yard"],
    lots: 2,
    cost: { rp: 16, lumber: 5, ore: 1 },
    construction: { skills: ["industry"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Establish Work Site (lumber camp)" },
    effects: "+1 max Lumber capacity each; must be adjacent to a Water Border",
    flags: { capacity: { commodity: "lumber", amount: 1 }, requiresWaterBorder: true }
  }),
  S({
    id: "luxuryStore",
    aoNId: 30,
    name: "Luxury Store",
    level: 6,
    traits: ["building"],
    lots: 1,
    cost: { rp: 28, lumber: 10, luxuries: 6 },
    construction: { skills: ["trade"], rank: "expert", dc: 22 },
    upgradeFrom: ["generalStore"],
    upgradeTo: ["magicShop"],
    itemBonus: { bonus: 1, targets: "Establish Trade Agreement" },
    effects: "Block must contain a Mansion or Noble Villa; settlement level +1 for luxury magic items (stacks ×3)",
    flags: { blockRequires: ["mansion", "nobleVilla"], settlementLevel: 1 }
  }),
  S({
    id: "magicShop",
    aoNId: 31,
    name: "Magic Shop",
    level: 8,
    traits: ["building"],
    lots: 1,
    cost: { rp: 44, lumber: 8, luxuries: 6, stone: 6 },
    construction: { skills: ["magic"], rank: "expert", dc: 24 },
    upgradeFrom: ["luxuryStore"],
    upgradeTo: ["occultShop"],
    itemBonus: { bonus: 1, targets: "Supernatural Solution" },
    effects: "Settlement level +1 for magic items (stacks ×3, overlaps with specific stores)",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "magicalStreetlamps",
    aoNId: 32,
    name: "Magical Streetlamps",
    level: 5,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 20 },
    construction: { skills: ["magic"], rank: "expert", dc: 20 },
    effects: "Illuminates the whole grid (checkbox); first each turn: Crime −1",
    flags: { infrastructure: "magicalStreetlamps" }
  }),
  S({
    id: "mansion",
    aoNId: 33,
    name: "Mansion",
    level: 5,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 10, lumber: 6, luxuries: 6, stone: 3 },
    construction: { skills: ["industry"], rank: "trained", dc: 20 },
    upgradeFrom: ["houses"],
    upgradeTo: ["nobleVilla"],
    itemBonus: { bonus: 1, targets: "Improve Lifestyle" },
    effects: "—"
  }),
  S({
    id: "marketplace",
    aoNId: 34,
    name: "Marketplace",
    level: 4,
    traits: ["building", "residential"],
    lots: 2,
    cost: { rp: 48, lumber: 4 },
    construction: { skills: ["trade"], rank: "trained", dc: 19 },
    upgradeFrom: ["generalStore"],
    itemBonus: { bonus: 1, targets: "Establish Trade Agreement" },
    effects: "Without a General Store or Marketplace: settlement level −2 for purchases",
    flags: { purchaseAccess: true }
  }),
  S({
    id: "menagerie",
    aoNId: 35,
    name: "Menagerie",
    level: 12,
    traits: ["building", "edifice"],
    lots: 4,
    cost: { rp: 26, lumber: 14, ore: 10, stone: 10 },
    construction: { skills: ["wilderness"], rank: "expert", dc: 30 },
    upgradeFrom: ["park"],
    itemBonus: { bonus: 2, targets: "Rest and Relax (Wilderness)" },
    effects:
      "Add a captured creature of level ≤ kingdom −4 with Int −4/−5: +1 Fame/Infamy or one Ruin −1; each sapient (Int ≥ −3) displayed: +1 Unrest at turn start"
  }),
  S({
    id: "militaryAcademy",
    aoNId: 36,
    name: "Military Academy",
    level: 12,
    traits: ["building", "edifice"],
    lots: 2,
    cost: { rp: 36, lumber: 12, ore: 6, stone: 10 },
    construction: { skills: ["warfare"], rank: "expert", dc: 30 },
    upgradeFrom: ["academy"],
    itemBonus: { bonus: 2, targets: "Pledge of Fealty (Warfare); Train Army (Appendix 3)" },
    effects: "—"
  }),
  S({
    id: "mill",
    aoNId: 37,
    name: "Mill",
    level: 2,
    traits: ["building"],
    lots: 1,
    cost: { rp: 6, lumber: 2, stone: 1 },
    construction: { skills: ["industry"], rank: "trained", dc: 16 },
    itemBonus: { bonus: 1, targets: "Harvest Crops" },
    effects: "Adjacent to a Water Border: settlement Consumption −1 (min 0)",
    flags: { consumption: -1, requiresWaterBorder: true }
  }),
  S({
    id: "mint",
    aoNId: 38,
    name: "Mint",
    level: 15,
    traits: ["building", "edifice"],
    lots: 1,
    cost: { rp: 30, lumber: 12, ore: 20, stone: 16 },
    construction: { skills: ["trade"], rank: "master", dc: 34 },
    itemBonus: { bonus: 3, targets: "Capital Investment, Collect Taxes, Repair Reputation (Crime)" },
    effects: "—"
  }),
  S({
    id: "monument",
    aoNId: 39,
    name: "Monument",
    level: 3,
    traits: ["building", "edifice"],
    lots: 1,
    cost: { rp: 6, stone: 1 },
    construction: { skills: ["arts"], rank: "trained", dc: 18 },
    effects: "First monument each turn: Unrest −1 and one Ruin −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "museum",
    aoNId: 40,
    name: "Museum",
    level: 5,
    traits: ["building", "famous", "infamous"],
    lots: 2,
    cost: { rp: 30, lumber: 6, stone: 2 },
    construction: { skills: ["exploration"], rank: "trained", dc: 20 },
    itemBonus: { bonus: 1, targets: "Rest and Relax (Arts)" },
    effects: "Donate a significant item (level ≥6): Unrest −1; remove it: Unrest +1"
  }),
  S({
    id: "nobleVilla",
    aoNId: 41,
    name: "Noble Villa",
    level: 9,
    traits: ["building", "residential"],
    lots: 2,
    cost: { rp: 24, lumber: 10, luxuries: 6, stone: 8 },
    construction: { skills: ["politics"], rank: "expert", dc: 19 },
    upgradeFrom: ["mansion"],
    itemBonus: { bonus: 1, targets: "Improve Lifestyle; Quell Unrest (Politics)" },
    effects: "First noble villa each turn: Unrest −2",
    flags: { firstBuildUnrest: "2" }
  }),
  S({
    id: "occultShop",
    aoNId: 42,
    name: "Occult Shop",
    level: 13,
    traits: ["building"],
    lots: 1,
    cost: { rp: 38, lumber: 12, luxuries: 12, stone: 6 },
    construction: { skills: ["magic"], rank: "master", dc: 32 },
    upgradeFrom: ["magicShop"],
    itemBonus: { bonus: 2, targets: "Prognostication" },
    effects: "Settlement level +1 for magic items (stacks ×3); +2 item to esoteric Research/Recall Knowledge",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "operaHouse",
    aoNId: 43,
    name: "Opera House",
    level: 15,
    traits: ["building", "edifice", "famous", "infamous"],
    lots: 2,
    cost: { rp: 40, lumber: 20, luxuries: 18, stone: 16 },
    construction: { skills: ["arts"], rank: "master", dc: 34 },
    upgradeFrom: ["theater"],
    itemBonus: { bonus: 3, targets: "Celebrate Holiday, Create a Masterpiece" },
    effects: "First each turn: Unrest −4; +3 item to Performance Earn Income",
    flags: { firstBuildUnrest: "4" }
  }),
  S({
    id: "orphanage",
    aoNId: 44,
    name: "Orphanage",
    level: 2,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 6, lumber: 2 },
    construction: { skills: ["industry"], rank: "untrained", dc: 16 },
    upgradeFrom: ["houses"],
    effects: "First orphanage each turn: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "palace",
    aoNId: 45,
    name: "Palace",
    level: 15,
    traits: ["building", "edifice", "famous", "infamous"],
    lots: 4,
    cost: { rp: 108, lumber: 20, luxuries: 12, ore: 15, stone: 20 },
    construction: { skills: ["defense", "industry", "magic", "statecraft"], rank: "master", dc: 34 },
    upgradeFrom: ["castle"],
    itemBonus: {
      bonus: 3,
      targets: "New Leadership, Pledge of Fealty, Send Diplomatic Envoy; Garrison/Recover/Recruit Army"
    },
    effects:
      "Capital only. First ever: Unrest −10. 3 Leadership activities per PC leader; Ruler +3 item on Leadership activities. After a capital move: functions as a 4-lot Noble Villa",
    flags: { firstBuildUnrest: "10", capitalLeadership: true, capitalOnly: true }
  }),
  S({
    id: "park",
    aoNId: 46,
    name: "Park",
    level: 3,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 5 },
    construction: { skills: ["wilderness"], rank: "untrained", dc: 18 },
    upgradeTo: ["menagerie"],
    itemBonus: { bonus: 1, targets: "Rest and Relax (Wilderness)" },
    effects: "First park each turn: Unrest −1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "pavedStreets",
    aoNId: 47,
    name: "Paved Streets",
    level: 4,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 12, stone: 6 },
    construction: { skills: ["industry"], rank: "trained", dc: 19 },
    effects: "5-minute lot movement (checkbox)",
    flags: { infrastructure: "pavedStreets" }
  }),
  S({
    id: "pier",
    aoNId: 48,
    name: "Pier",
    level: 3,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 16, lumber: 2 },
    construction: { skills: ["boating"], rank: "untrained", dc: 18 },
    upgradeTo: ["waterfront"],
    itemBonus: { bonus: 1, targets: "Go Fishing" },
    effects: "Must be adjacent to a Water Border",
    flags: { requiresWaterBorder: true }
  }),
  S({
    id: "rubble",
    aoNId: 49,
    name: "Rubble",
    level: 0,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 0 },
    construction: { skills: ["engineering"], rank: "untrained", dc: 0 },
    effects: "Created by events and failed Demolish; blocks building until Demolished"
  }),
  S({
    id: "sacredGrove",
    aoNId: 50,
    name: "Sacred Grove",
    level: 5,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 36 },
    construction: { skills: ["wilderness"], rank: "trained", dc: 20 },
    itemBonus: { bonus: 1, targets: "Quell Unrest (Folklore)" },
    effects: "Settlement level +1 for primal items (stacks ×3)",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "secureWarehouse",
    aoNId: 51,
    name: "Secure Warehouse",
    level: 6,
    traits: ["building"],
    lots: 2,
    cost: { rp: 24, lumber: 6, ore: 4, stone: 6 },
    construction: { skills: ["industry"], rank: "expert", dc: 22 },
    itemBonus: { bonus: 1, targets: "Craft Luxuries" },
    effects: "+1 max Luxuries capacity each",
    flags: { capacity: { commodity: "luxuries", amount: 1 } }
  }),
  S({
    id: "sewerSystem",
    aoNId: 52,
    name: "Sewer System",
    level: 7,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 24, lumber: 8, stone: 8 },
    construction: { skills: ["engineering"], rank: "expert", dc: 23 },
    itemBonus: { bonus: 1, targets: "Clandestine Business" },
    effects: "Settlement Consumption −1 (checkbox; all grids in a metropolis); modifies events",
    flags: { infrastructure: "sewerSystem", consumption: -1 }
  }),
  S({
    id: "shrine",
    aoNId: 53,
    name: "Shrine",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 8, lumber: 2, stone: 1 },
    construction: { skills: ["folklore"], rank: "trained", dc: 15 },
    upgradeTo: ["temple"],
    itemBonus: { bonus: 1, targets: "Celebrate Holiday" },
    effects: "Settlement level +1 for divine items (stacks ×3; not with Temple/Cathedral)",
    flags: { settlementLevel: 1 }
  }),
  S({
    id: "smithy",
    aoNId: 54,
    name: "Smithy",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 8, lumber: 2, ore: 1, stone: 1 },
    construction: { skills: ["industry"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Trade Commodities; Outfit Army (Appendix 3)" },
    effects: "+1 item to metal Craft"
  }),
  S({
    id: "specializedArtisan",
    aoNId: 55,
    name: "Specialized Artisan",
    level: 4,
    traits: ["building"],
    lots: 1,
    cost: { rp: 10, lumber: 4, luxuries: 1 },
    construction: { skills: ["trade"], rank: "expert", dc: 19 },
    itemBonus: { bonus: 1, targets: "Craft Luxuries" },
    effects: "+1 item to Craft specialized goods"
  }),
  S({
    id: "stable",
    aoNId: 56,
    name: "Stable",
    level: 3,
    traits: ["yard"],
    lots: 1,
    cost: { rp: 10, lumber: 2 },
    construction: { skills: ["wilderness"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Establish Trade Agreement" },
    effects: "—"
  }),
  S({
    id: "stockyard",
    aoNId: 57,
    name: "Stockyard",
    level: 3,
    traits: ["yard"],
    lots: 4,
    cost: { rp: 20, lumber: 4 },
    construction: { skills: ["industry"], rank: "untrained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Gather Livestock" },
    effects: "Settlement Consumption −1",
    flags: { consumption: -1 }
  }),
  S({
    id: "stonemason",
    aoNId: 58,
    name: "Stonemason",
    level: 3,
    traits: ["building"],
    lots: 2,
    cost: { rp: 16, lumber: 2 },
    construction: { skills: ["industry"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Establish Work Site (quarry)" },
    effects: "+1 max Stone capacity each",
    flags: { capacity: { commodity: "stone", amount: 1 } }
  }),
  S({
    id: "tannery",
    aoNId: 59,
    name: "Tannery",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 6, lumber: 2 },
    construction: { skills: ["industry"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Trade Commodities" },
    effects: "Cannot share a block with Residential (except Tenements)",
    flags: { noResidentialBlock: true }
  }),
  S({
    id: "tavernDive",
    aoNId: 60,
    name: "Tavern, Dive",
    level: 1,
    traits: ["building"],
    lots: 1,
    cost: { rp: 12, lumber: 1 },
    construction: { skills: ["trade"], rank: "trained", dc: 15 },
    upgradeTo: ["tavernPopular"],
    effects: "First dive tavern each turn: Unrest −1 but Crime +1",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "tavernPopular",
    aoNId: 61,
    name: "Tavern, Popular",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 24, lumber: 6, stone: 2 },
    construction: { skills: ["trade"], rank: "expert", dc: 18 },
    upgradeFrom: ["tavernDive"],
    upgradeTo: ["tavernLuxury"],
    itemBonus: { bonus: 1, targets: "Hire Adventurers; Rest and Relax (Trade)" },
    effects: "First each turn: Unrest −2; +1 item to Performance Earn Income and Gather Information",
    flags: { firstBuildUnrest: "2" }
  }),
  S({
    id: "tavernLuxury",
    aoNId: 62,
    name: "Tavern, Luxury",
    level: 9,
    traits: ["building", "famous"],
    lots: 2,
    cost: { rp: 48, lumber: 10, luxuries: 8, stone: 8 },
    construction: { skills: ["trade"], rank: "master", dc: 26 },
    upgradeFrom: ["tavernPopular"],
    upgradeTo: ["tavernWorldClass"],
    itemBonus: { bonus: 2, targets: "Hire Adventurers; Rest and Relax (Trade)" },
    effects: "First each turn: Unrest −1d4+1; +2 item to Performance Earn Income and Gather Information",
    flags: { firstBuildUnrest: "1d4+1" }
  }),
  S({
    id: "tavernWorldClass",
    aoNId: 63,
    name: "Tavern, World-Class",
    level: 15,
    traits: ["building", "edifice", "famous"],
    lots: 2,
    cost: { rp: 64, lumber: 18, luxuries: 15, stone: 15 },
    construction: { skills: ["trade"], rank: "master", dc: 34 },
    upgradeFrom: ["tavernLuxury"],
    itemBonus: { bonus: 3, targets: "Hire Adventurers; Rest and Relax (Trade); Repair Reputation (Strife)" },
    effects: "First each turn: Unrest −2d4; +3 item to Performance Earn Income and Gather Information",
    flags: { firstBuildUnrest: "2d4" }
  }),
  S({
    id: "temple",
    aoNId: 64,
    name: "Temple",
    level: 7,
    traits: ["building", "famous", "infamous"],
    lots: 2,
    cost: { rp: 32, lumber: 6, stone: 6 },
    construction: { skills: ["folklore"], rank: "trained", dc: 23 },
    upgradeFrom: ["shrine"],
    upgradeTo: ["cathedral"],
    itemBonus: { bonus: 1, targets: "Celebrate Holiday, Provide Care" },
    effects:
      "First temple each turn: Unrest −2; settlement level +1 for divine items (stacks ×3; not with Shrine/Cathedral)",
    flags: { firstBuildUnrest: "2", settlementLevel: 1 }
  }),
  S({
    id: "tenement",
    aoNId: 65,
    name: "Tenement",
    level: 0,
    traits: ["building", "residential"],
    lots: 1,
    cost: { rp: 1, lumber: 1 },
    construction: { skills: ["industry"], rank: "untrained", dc: 14 },
    upgradeTo: ["houses"],
    ruin: { kind: "any", points: 1 },
    effects: "First tenements each turn: Unrest −1"
  }),
  S({
    id: "theater",
    aoNId: 66,
    name: "Theater",
    level: 9,
    traits: ["building"],
    lots: 2,
    cost: { rp: 24, lumber: 8, stone: 3 },
    construction: { skills: ["arts"], rank: "expert", dc: 26 },
    upgradeFrom: ["festivalHall"],
    upgradeTo: ["operaHouse"],
    itemBonus: { bonus: 2, targets: "Celebrate Holiday" },
    effects: "First theater each turn: Unrest −1; +2 item to Performance Earn Income",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "thievesGuild",
    aoNId: 67,
    name: "Thieves' Guild",
    level: 5,
    traits: ["building", "infamous"],
    lots: 1,
    cost: { rp: 25, lumber: 4 },
    construction: { skills: ["intrigue"], rank: "trained", dc: 20 },
    itemBonus: { bonus: 1, targets: "Infiltration" },
    ruin: { kind: "crime", points: 1 },
    effects: "+1 item to Create Forgeries"
  }),
  S({
    id: "townHall",
    aoNId: 68,
    name: "Town Hall",
    level: 2,
    traits: ["building", "edifice"],
    lots: 2,
    cost: { rp: 22, lumber: 4, stone: 4 },
    construction: { skills: ["defense", "industry", "magic", "statecraft"], rank: "trained", dc: 16 },
    upgradeTo: ["castle"],
    effects: "First town hall each turn: Unrest −1; in the capital: 3 Leadership activities per PC leader",
    flags: { firstBuildUnrest: "1", capitalLeadership: true }
  }),
  S({
    id: "tradeShop",
    aoNId: 69,
    name: "Trade Shop",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 10, lumber: 2 },
    construction: { skills: ["trade"], rank: "trained", dc: 18 },
    upgradeTo: ["guildhall"],
    itemBonus: { bonus: 1, targets: "Purchase Commodities" },
    effects: "Pick a trade; +1 item to associated Crafting"
  }),
  S({
    id: "university",
    aoNId: 70,
    name: "University",
    level: 15,
    traits: ["building", "edifice", "famous"],
    lots: 4,
    cost: { rp: 78, lumber: 18, luxuries: 18, stone: 18 },
    construction: { skills: ["scholarship"], rank: "master", dc: 34 },
    upgradeFrom: ["academy"],
    itemBonus: { bonus: 3, targets: "Creative Solution" },
    effects: "+3 item to Recall Knowledge (Investigate), Researching, Decipher Writing"
  }),
  S({
    id: "wallStone",
    aoNId: 71,
    name: "Wall, Stone",
    level: 5,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 4, stone: 8 },
    construction: { skills: ["defense"], rank: "trained", dc: 20 },
    upgradeFrom: ["wallWooden"],
    effects: "First stone wall per settlement: Unrest −1; check one border's wall box",
    flags: { border: "wall", firstBuildUnrest: "1" }
  }),
  S({
    id: "wallWooden",
    aoNId: 72,
    name: "Wall, Wooden",
    level: 1,
    traits: ["infrastructure"],
    lots: 0,
    cost: { rp: 2, lumber: 4 },
    construction: { skills: ["defense"], rank: "untrained", dc: 15 },
    upgradeTo: ["wallStone"],
    effects: "First wooden wall per settlement: Unrest −1; check one border's wall box",
    flags: { border: "wall", firstBuildUnrest: "1" }
  }),
  S({
    id: "watchtower",
    aoNId: 73,
    name: "Watchtower",
    level: 3,
    traits: ["building"],
    lots: 1,
    cost: { rp: 12, lumber: 4 },
    construction: { skills: ["defense"], rank: "trained", dc: 18 },
    itemBonus: { bonus: 1, targets: "Checks to resolve events affecting the settlement" },
    effects: "First watchtower each turn: Unrest −1 (4 Lumber or 4 Stone)",
    flags: { firstBuildUnrest: "1" }
  }),
  S({
    id: "waterfront",
    aoNId: 74,
    name: "Waterfront",
    level: 8,
    traits: ["yard"],
    lots: 4,
    cost: { rp: 90, lumber: 10 },
    construction: { skills: ["boating"], rank: "expert", dc: 24 },
    upgradeFrom: ["pier"],
    itemBonus: { bonus: 1, targets: "Go Fishing; Establish Trade Agreement & Rest and Relax (Boating)" },
    effects: "Must be adjacent to a Water Border; settlement level +1 for purchases (stacks)",
    flags: { requiresWaterBorder: true, purchaseLevel: 1 }
  }),
  S({
    id: "gladiatorialArena",
    aoNId: 76,
    name: "Gladiatorial Arena",
    level: 15,
    traits: ["edifice", "famous", "infamous", "yard"],
    lots: 4,
    cost: { rp: 58, lumber: 10, stone: 30 },
    construction: { skills: ["warfare"], rank: "master", dc: 34 },
    upgradeFrom: ["arena"],
    itemBonus: { bonus: 3, targets: "Celebrate Holiday, Hire Adventurers, Quell Unrest (Warfare)" },
    effects: "Retrain combat feats in 4 days",
    source: "companion",
    note: "Requires Amiri as a member of the kingdom (Kingmaker Companion Guide pg. 10)"
  }),
  S({
    id: "printingHouse",
    aoNId: 77,
    name: "Printing House",
    level: 10,
    traits: ["building", "edifice"],
    lots: 2,
    cost: { rp: 48, lumber: 12, luxuries: 12 },
    construction: { skills: ["industry"], rank: "master", dc: 27 },
    itemBonus: { bonus: 2, targets: "Improve Lifestyle, Quell Unrest" },
    effects: "+2 item to Gather Information / Research; unlocks The Local Paper event",
    source: "companion",
    note: "Requires the completion of Linzi's companion quest (Kingmaker Companion Guide pg. 54)"
  })
];

export const STRUCTURES_BY_ID: Record<string, StructureDef> = Object.fromEntries(
  STRUCTURES.map(structure => [structure.id, structure])
);
