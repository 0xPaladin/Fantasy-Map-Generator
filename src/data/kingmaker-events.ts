// Pathfinder 2e Kingmaker events; reference: docs/plans/kingmaker-kingdom-events.md
// Condensed from the Kingmaker Adventure Path (AoN KMEvents IDs 1–45).
// "Increase X" on a Ruin means Ruin points (overflow rule in the rules doc §9).

import type { KingdomEffect, KingdomSkill, LeadershipRole } from "@/types/kingdom";

export type EventTrait = "beneficial" | "dangerous" | "continuous" | "hex" | "settlement" | "fortune";

export interface EventDef {
  id: string;
  aoNId: number;
  name: string;
  modifier: number;
  traits: EventTrait[];
  location?: string;
  skill: KingdomSkill;
  leader: LeadershipRole;
  requirements?: string;
  outcomes: { cs: string; s: string; f: string; cf: string };
  /** deterministic consequences; absent where the outcome needs a choice or map action */
  effects?: Partial<Record<"cs" | "s" | "f" | "cf", KingdomEffect>>;
  resolution?: string;
  special?: string;
  source?: "companion";
}

export const LEADER_EVENT_BONUS = (level: number): number => (level >= 15 ? 3 : level >= 9 ? 2 : 1);

export const EVENTS: readonly EventDef[] = [
  {
    id: "archaeologicalFind",
    aoNId: 1,
    name: "Archaeological Find",
    modifier: 0,
    traits: ["beneficial", "hex"],
    location: "A claimed hex outside settlement influence",
    skill: "exploration",
    leader: "viceroy",
    outcomes: {
      cs: "Unrest −1d4; +2 circumstance to Culture- and Economy-based checks until end of next turn; Unrest −1 more if any settlement has a Museum",
      s: "Unrest −2",
      f: "Nothing of note",
      cf: "Unrest +1d4; Decay +1; may retry as a Region activity (Exploration, DC +2)"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d4" } },
      s: { unrest: -2 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "decay", amount: 1 } }
    }
  },
  {
    id: "assassinationAttempt",
    aoNId: 2,
    name: "Assassination Attempt",
    modifier: 1,
    traits: ["dangerous"],
    skill: "intrigue",
    leader: "warden",
    special: "At war: modifier +3. Target: DC 11 flat check → NPC leader, else a friendly notable NPC",
    outcomes: {
      cs: "Unrest −1d4; one Ruin −1",
      s: "Target unharmed",
      f: "Unrest +1d4; if a leader, removed from the role until end of next turn",
      cf: "NPC slain: Unrest +2d4; Decay +1d4; role vacant"
    }
  },
  {
    id: "banditActivity",
    aoNId: 3,
    name: "Bandit Activity",
    modifier: 1,
    traits: ["continuous", "dangerous"],
    skill: "defense",
    leader: "warden",
    resolution: "Critical success, or a side quest against the bandits",
    outcomes: {
      cs: "Unrest −1d4; +1 circumstance to Economy-based checks next turn",
      s: "Resource Dice −1 next turn",
      f: "Unrest +1; Resource Dice −4 next turn",
      cf: "Unrest +1d4; one Ruin +1; Resource Dice halved or −4 (lower) next turn"
    }
  },
  {
    id: "boomtown",
    aoNId: 4,
    name: "Boomtown",
    modifier: 0,
    traits: ["beneficial", "settlement"],
    location: "The smallest settlement",
    skill: "trade",
    leader: "treasurer",
    special: "Settlement without a Dump: result worsened one degree",
    outcomes: {
      cs: "+4 Resource Dice next turn; all structure item bonuses there doubled for that turn (may exceed the cap)",
      s: "+2 Resource Dice next turn; one structure's item bonus doubled",
      f: "+1 Resource Die next turn",
      cf: "Resource Dice −2 next turn"
    },
    effects: {
      cs: { resourceDice: 4 },
      s: { resourceDice: 2 },
      f: { resourceDice: 1 },
      cf: { resourceDice: -2 }
    }
  },
  {
    id: "buildingDemand",
    aoNId: 5,
    name: "Building Demand",
    modifier: -1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "The largest settlement",
    skill: "politics",
    leader: "viceroy",
    resolution:
      "Success or critical success, or completing the demanded build/demolition (committing the settlement's Civic activities skips the check)",
    outcomes: {
      cs: "Demand dropped",
      s: "Unrest +1",
      f: "Unrest +1; Resource Dice −2 next turn",
      cf: "As failure, plus Decay +1"
    }
  },
  {
    id: "cropFailure",
    aoNId: 6,
    name: "Crop Failure",
    modifier: 0,
    traits: ["dangerous", "hex"],
    location: "A Farmland hex (none → no effect)",
    skill: "agriculture",
    leader: "treasurer",
    outcomes: {
      cs: "Contained",
      s: "Consumption +1 next turn",
      f: "Consumption +1d4+1 next turn",
      cf: "As failure and the Farmland is destroyed"
    }
  },
  {
    id: "cultActivity",
    aoNId: 7,
    name: "Cult Activity",
    modifier: 1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "A secret settlement of the GM's choice",
    skill: "intrigue",
    leader: "magister",
    resolution:
      "Locate with Intrigue each turn, then defeat with Folklore each turn (Folklore DC −5 after a critical success on Intrigue)",
    special: "Sewer System in the settlement: −2 item on the Intrigue check; during Chapter 5: modifier +3",
    outcomes: {
      cs: "Headquarters found; Folklore DC −5",
      s: "Found (no DC reduction); Unrest +1",
      f: "Unrest +1",
      cf: "Unrest +1d4; Corruption +1"
    }
  },
  {
    id: "diplomaticOverture",
    aoNId: 8,
    name: "Diplomatic Overture",
    modifier: 0,
    traits: ["beneficial"],
    skill: "statecraft",
    leader: "emissary",
    special:
      "A random Negotiation DC group sends an ambassador; without relations the kingdom may immediately Send Diplomatic Envoy instead",
    outcomes: {
      cs: "Choose two: +5 Commodities (choice), +2 Resource Dice next turn, or an automatic trade agreement",
      s: "Choose one",
      f: "Nothing",
      cf: "Bribe with 5 Commodities or 10 RP, or lose relations (re-establish at −2)"
    }
  },
  {
    id: "discovery",
    aoNId: 9,
    name: "Discovery",
    modifier: 0,
    traits: ["beneficial"],
    skill: "scholarship",
    leader: "counselor",
    outcomes: {
      cs: "+1 Fame/Infamy and +6 Resource Dice next turn; Unrest −2",
      s: "+3 Resource Dice next turn",
      f: "+1 Resource Die next turn",
      cf: "Resource Dice −2 next turn"
    },
    effects: {
      cs: { fame: 1, resourceDice: 6, unrest: -2 },
      s: { resourceDice: 3 },
      f: { resourceDice: 1 },
      cf: { resourceDice: -2 }
    }
  },
  {
    id: "drugDen",
    aoNId: 10,
    name: "Drug Den",
    modifier: 1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "The largest settlement, one Residential lot",
    skill: "intrigue",
    leader: "counselor",
    resolution: "Critical success (or an infiltration adventure)",
    outcomes: {
      cs: "Ended",
      s: "Unrest +1 (continues)",
      f: "Unrest +1; Crime +1; Decay +1",
      cf: "Unrest +1d4; Crime and Decay +1/+2; the lot becomes Rubble and the den moves to another Residential lot"
    }
  },
  {
    id: "economicSurge",
    aoNId: 11,
    name: "Economic Surge",
    modifier: 2,
    traits: ["beneficial", "continuous"],
    skill: "trade",
    leader: "treasurer",
    resolution: "Critical failure, or two consecutive failures",
    outcomes: {
      cs: "+2 Resource Dice next turn",
      s: "+1 Resource Die next turn",
      f: "Surge slows (ends after two consecutive failures)",
      cf: "Surge ends"
    },
    effects: {
      cs: { resourceDice: 2 },
      s: { resourceDice: 1 }
    }
  },
  {
    id: "expansionDemand",
    aoNId: 12,
    name: "Expansion Demand",
    modifier: 0,
    traits: ["continuous", "dangerous"],
    skill: "exploration",
    leader: "warden",
    resolution: "Success or critical success",
    special: "Result improved one degree if a hex was Claimed this turn",
    outcomes: {
      cs: "Citizens pleased",
      s: "Claim a Hex next turn or Unrest +1",
      f: "Unrest +1; another +1 if no Claim next turn",
      cf: "Unrest +2"
    }
  },
  {
    id: "festiveInvitation",
    aoNId: 13,
    name: "Festive Invitation",
    modifier: 0,
    traits: ["beneficial"],
    skill: "arts",
    leader: "ruler",
    requirements: "Diplomatic relations (none → no effect)",
    special: "May bring up to 4 Resource Dice as gifts (Resource Dice −that many next turn)",
    outcomes: {
      cs: "Per gift die: pick a Commodity and roll the die for its amount; DC 11 flat → ally extends a Diplomatic Overture or Visiting Celebrity next turn",
      s: "Per gift die: +1 of one chosen Commodity",
      f: "Gifts not reciprocated",
      cf: "DC 11 flat or the ally cuts ties; Unrest +1"
    }
  },
  {
    id: "feud",
    aoNId: 14,
    name: "Feud",
    modifier: 0,
    traits: ["continuous", "dangerous", "settlement"],
    location: "Two settlements (fewer → no effect)",
    skill: "politics",
    leader: "counselor",
    resolution: "Critical success, or after ≥3 turns pay 4 Resource Dice of RP",
    outcomes: {
      cs: "Feud ends; +2 Resource Dice next turn",
      s: "Simmers; continues",
      f: "No army recruiting in those settlements; Unrest +1",
      cf: "As failure; Unrest +2 and one Ruin +1 (doubled if critical failure last turn too)"
    }
  },
  {
    id: "foodShortage",
    aoNId: 15,
    name: "Food Shortage",
    modifier: 1,
    traits: ["dangerous"],
    skill: "agriculture",
    leader: "treasurer",
    outcomes: {
      cs: "Rationed through",
      s: "Consumption +1 next turn; DC 6 flat or recurs",
      f: "Consumption +1 per settlement next turn; DC 16 flat or recurs",
      cf: "Unrest +2; Strife +1; Consumption +1 per settlement; recurs"
    }
  },
  {
    id: "foodSurplus",
    aoNId: 16,
    name: "Food Surplus",
    modifier: 0,
    traits: ["beneficial"],
    skill: "agriculture",
    leader: "treasurer",
    special: "Ends any ongoing Food Shortage",
    outcomes: {
      cs: "Skip Pay Consumption next turn; +1d6 Food",
      s: "Consumption −2 next turn; +1d6 Food",
      f: "Consumption −1 next turn",
      cf: "Unrest +1; one Ruin +1"
    },
    effects: {
      cs: { commodity: { type: "food", dice: "1d6" } },
      s: { commodity: { type: "food", dice: "1d6" } },
      cf: { unrest: 1, ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "goodWeather",
    aoNId: 17,
    name: "Good Weather",
    modifier: 1,
    traits: ["beneficial", "fortune"],
    skill: "wilderness",
    leader: "magister",
    outcomes: {
      cs: "Unrest −1d6; next turn roll twice (take better) on one Agriculture/Boating/Exploration/Wilderness check",
      s: "Unrest −1d4",
      f: "Unrest −1",
      cf: "Nothing"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrestRoll: { sign: -1, dice: "1d4" } },
      f: { unrest: -1 }
    }
  },
  {
    id: "inquisition",
    aoNId: 18,
    name: "Inquisition",
    modifier: 1,
    traits: ["continuous", "dangerous"],
    skill: "folklore",
    leader: "magister",
    resolution: "Critical success, or a quest against its leaders",
    outcomes: {
      cs: "Choose: pacify (ends; next occurrence modifier +2) or defeat (ends; one Ruin +1)",
      s: "Unrest +1",
      f: "Unrest +1d4; two Ruins +1",
      cf: "As failure; GM targets a structure → basic Defense check or Rubble and Decay +1"
    }
  },
  {
    id: "justicePrevails",
    aoNId: 19,
    name: "Justice Prevails",
    modifier: 0,
    traits: ["beneficial"],
    skill: "statecraft",
    leader: "warden",
    outcomes: {
      cs: "Unrest −1d6 and each Ruin −1; or end one of Bandit Activity, Cult Activity, Drug Den, Inquisition, Sacrifices, Sensational Crime, Squatters, Vandals",
      s: "Unrest −1d4 or two Ruins −1 each",
      f: "If Quell Unrest is not used next turn: Unrest +1d4 at that turn's end",
      cf: "Unrest +1d4; Crime +2; another Ruin +1"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrestRoll: { sign: -1, dice: "1d4" } },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "crime", amount: 2 } }
    }
  },
  {
    id: "landRush",
    aoNId: 20,
    name: "Land Rush",
    modifier: 1,
    traits: ["dangerous", "hex"],
    location: "An unclaimed hex adjacent to the kingdom",
    skill: "politics",
    leader: "viceroy",
    special: "Settlers built a Farmland or Work Site (GM choice) there",
    outcomes: {
      cs: "Hex auto-claimed (+10 XP, Size +1) with its improvement; Unrest −1",
      s: "Pay 4 Resource Dice of RP → treat as critical success; refuse → treat as failure",
      f: "Unrest +1",
      cf: "Unrest +1d4; two Ruins +1"
    }
  },
  {
    id: "localDisaster",
    aoNId: 21,
    name: "Local Disaster",
    modifier: 0,
    traits: ["dangerous", "settlement"],
    location: "A random settlement",
    skill: "industry",
    leader: "magister",
    special: "Cemetery in the settlement: halve the Resource Dice reductions",
    outcomes: {
      cs: "No damage",
      s: "Resource Dice −2 next turn",
      f: "Decay +1; Rubble in 3 lots (players' choice); Resource Dice −4 next turn",
      cf: "1d6 Decay; Rubble in one lot per affected block; Resource Dice −6 next turn"
    }
  },
  {
    id: "monsterActivity",
    aoNId: 22,
    name: "Monster Activity",
    modifier: 0,
    traits: ["continuous", "dangerous", "hex"],
    location: "A claimed hex outside settlement influence",
    skill: "defense",
    leader: "ruler",
    resolution: "Critical success, or the PCs slay the monster(s)",
    outcomes: {
      cs: "Slain: +1d4 Luxuries; +2 Resource Dice next turn",
      s: "Driven off; Unrest +1",
      f: "Nearest Farmland/Work Site destroyed; Unrest +1d4; Decay +1",
      cf: "Reaches the nearest settlement: borders unprotected → one structure Rubble, Unrest +1d4, Decay +2; else a wall destroyed, Unrest +1, Decay +1"
    }
  },
  {
    id: "naturalDisaster",
    aoNId: 23,
    name: "Natural Disaster",
    modifier: 2,
    traits: ["dangerous"],
    skill: "wilderness",
    leader: "magister",
    outcomes: {
      cs: "Damage minimized",
      s: "Resource Dice −4 next turn",
      f: "One Farmland/Work Site hex destroyed; Decay +1; Unrest +1d6; Resource Dice −6 next turn",
      cf: "1d6 such hexes destroyed; Decay +1 per hex; Unrest +2d6; one settlement suffers a Local Disaster; Resource Dice −8 next turn"
    }
  },
  {
    id: "naturesBlessing",
    aoNId: 24,
    name: "Nature's Blessing",
    modifier: 0,
    traits: ["beneficial"],
    skill: "arts",
    leader: "magister",
    outcomes: {
      cs: "Next turn Craft Luxuries / Create a Masterpiece improved one degree; Unrest −1d6",
      s: "+1 status to Culture- and Stability-based checks next turn",
      f: "Nothing",
      cf: "Unrest +1"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      cf: { unrest: 1 }
    }
  },
  {
    id: "newSubjects",
    aoNId: 25,
    name: "New Subjects",
    modifier: 0,
    traits: ["beneficial"],
    skill: "statecraft",
    leader: "emissary",
    outcomes: {
      cs: "+6 Resource Dice and +1 Region activity next turn",
      s: "+3 Resource Dice next turn",
      f: "Unrest +1; +1 Resource Die next turn",
      cf: "Unrest +1d4; Strife +1"
    },
    effects: {
      cs: { resourceDice: 6 },
      s: { resourceDice: 3 },
      f: { unrest: 1, resourceDice: 1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "strife", amount: 1 } }
    }
  },
  {
    id: "noblesseOblige",
    aoNId: 26,
    name: "Noblesse Oblige",
    modifier: 0,
    traits: ["beneficial", "settlement"],
    location: "A settlement with a Mansion or Noble Villa (none → no effect)",
    skill: "arts",
    leader: "viceroy",
    outcomes: {
      cs: "Free Monument and Park in lots of the players' choice",
      s: "Next turn's Civic activity builds a Monument or Park for free, automatic success",
      f: "Nothing happens",
      cf: "Unrest +1; DC 11 flat or a Feud next turn"
    }
  },
  {
    id: "outstandingSuccess",
    aoNId: 27,
    name: "Outstanding Success",
    modifier: 0,
    traits: ["beneficial"],
    skill: "arts",
    leader: "counselor",
    outcomes: {
      cs: "+3 Resource Dice next turn",
      s: "+1 Resource Die next turn",
      f: "Nothing",
      cf: "Unrest +1; Corruption +1"
    },
    effects: {
      cs: { resourceDice: 3 },
      s: { resourceDice: 1 },
      cf: { unrest: 1, ruin: { kind: "corruption", amount: 1 } }
    }
  },
  {
    id: "pilgrimage",
    aoNId: 28,
    name: "Pilgrimage",
    modifier: 1,
    traits: ["beneficial"],
    skill: "folklore",
    leader: "magister",
    requirements: "At least one Shrine, Temple or Cathedral",
    outcomes: {
      cs: "+1d6 Luxuries; Unrest −1d6; one Ruin −1",
      s: "Unrest −1d4",
      f: "Consumption +1d4 next turn",
      cf: "Corruption +1; Consumption +1d4 next turn"
    }
  },
  {
    id: "plague",
    aoNId: 29,
    name: "Plague",
    modifier: 1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "The largest settlement",
    skill: "defense",
    leader: "ruler",
    resolution: "Critical success, or 4 successes of Provide Care (critical success counts as 2)",
    special:
      "−2 status on Civic activities in the plagued settlement without a Sewer System; no Dump → −4 item on the check, Sewer System → +2 item",
    outcomes: {
      cs: "Cured; Resource Dice −2 next turn",
      s: "Unrest +1d4; one Ruin +1",
      f: "Unrest +1d6; all Ruins +1",
      cf: "As failure; spreads to the nearest unaffected settlement as a separate Plague"
    }
  },
  {
    id: "politicalCalm",
    aoNId: 30,
    name: "Political Calm",
    modifier: -1,
    traits: ["beneficial"],
    skill: "politics",
    leader: "ruler",
    outcomes: {
      cs: "Unrest −1d6 or one Ruin −1; +2 status to event-resolution checks next turn",
      s: "Unrest −1d4",
      f: "Unrest −1",
      cf: "One Ruin +1"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrestRoll: { sign: -1, dice: "1d4" } },
      f: { unrest: -1 },
      cf: { ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "publicScandal",
    aoNId: 31,
    name: "Public Scandal",
    modifier: 0,
    traits: ["dangerous"],
    skill: "intrigue",
    leader: "counselor",
    special: "Involves an NPC leader (a PC only if the GM deems their conduct scandalous; otherwise no event)",
    outcomes: {
      cs: "Quashed",
      s: "Unrest +1",
      f: "Unrest +1d4; Corruption +1",
      cf: "Unrest +1d6; one Ruin +1; New Leadership to replace them (fail → recurs next turn); the leader taking any role within 1d4 turns → recurs"
    }
  },
  {
    id: "remarkableTreasure",
    aoNId: 32,
    name: "Remarkable Treasure",
    modifier: 2,
    traits: ["beneficial", "fortune"],
    skill: "exploration",
    leader: "emissary",
    outcomes: {
      cs: "+1d6 Luxuries; Unrest −1d4; +1 Fame/Infamy next turn; Hire Adventurers next turn rolls twice (better)",
      s: "+1d4 Luxuries; Unrest −1d4",
      f: "Unrest −1",
      cf: "Unrest +1 (GM may make the adventurers recurring antagonists)"
    },
    effects: {
      cs: { commodity: { type: "luxuries", dice: "1d6" }, unrestRoll: { sign: -1, dice: "1d4" }, fame: 1 },
      s: { commodity: { type: "luxuries", dice: "1d4" }, unrestRoll: { sign: -1, dice: "1d4" } },
      f: { unrest: -1 },
      cf: { unrest: 1 }
    }
  },
  {
    id: "sacrifices",
    aoNId: 33,
    name: "Sacrifices",
    modifier: 2,
    traits: ["continuous", "dangerous", "hex"],
    location: "A claimed hex within a secret settlement's influence",
    skill: "exploration",
    leader: "emissary",
    resolution: "Critical success (or a tracking adventure)",
    outcomes: {
      cs: "Ended",
      s: "Base hex located; DC −4 thereafter; Unrest +1",
      f: "Unrest +1d4; one Ruin +1",
      cf: "As failure; if located they relocate (DC back to normal); Unrest +1d6; two Ruins +2"
    }
  },
  {
    id: "sensationalCrime",
    aoNId: 34,
    name: "Sensational Crime",
    modifier: 1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "A random settlement",
    skill: "intrigue",
    leader: "warden",
    resolution: "Critical success (or a manhunt adventure)",
    outcomes: {
      cs: "Crime −2; another Ruin −2; on the first turn Crime −1 more",
      s: "Unrest +1",
      f: "Unrest +1d4; Crime +1",
      cf: "Unrest +1d6; Crime +2; another Ruin +2"
    }
  },
  {
    id: "squatters",
    aoNId: 35,
    name: "Squatters",
    modifier: -1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "Highest-Consumption or largest settlement; an empty lot is occupied and unusable",
    skill: "politics",
    leader: "viceroy",
    resolution: "Critical success, or build a Residential structure in the occupied lot",
    special: "Sewer System → +2 item on the check",
    outcomes: {
      cs: "Ended",
      s: "Unrest +1 (removed)",
      f: "Unrest +1d4",
      cf: "As failure; DC 6 flat next turn or spreads to another empty lot as a separate event; Consumption +1 per month until resolved"
    }
  },
  {
    id: "undeadUprising",
    aoNId: 36,
    name: "Undead Uprising",
    modifier: 0,
    traits: ["continuous", "dangerous", "settlement"],
    location: "The settlement with the most Cemeteries (else the largest)",
    skill: "folklore",
    leader: "magister",
    resolution: "Critical success (or destroy the source)",
    special: "+1 modifier per Cemetery in the settlement, max +4",
    outcomes: {
      cs: "Defeated",
      s: "Unrest +1",
      f: "Unrest +1d4; one Ruin +1",
      cf: "Unrest +2d4; all Ruins +1; one non-cemetery lot Rubble"
    }
  },
  {
    id: "unexpectedFind",
    aoNId: 37,
    name: "Unexpected Find",
    modifier: 0,
    traits: ["beneficial", "settlement"],
    location: "The newest settlement",
    skill: "trade",
    leader: "ruler",
    outcomes: {
      cs: "Item donated to the PCs (permanent or 4 consumables, kingdom level); re-donated → Unrest −2d4",
      s: "Donated to the community; Unrest −1d4",
      f: "Unrest −1",
      cf: "Unrest +1"
    }
  },
  {
    id: "vandals",
    aoNId: 38,
    name: "Vandals",
    modifier: 1,
    traits: ["continuous", "dangerous", "settlement"],
    location: "A random settlement",
    skill: "industry",
    leader: "warden",
    resolution: "Success or critical success",
    outcomes: {
      cs: "No damage (ends)",
      s: "Ends; Resource Dice −2 next turn",
      f: "Resource Dice −4 next turn",
      cf: "One player-chosen structure Rubble; Unrest +1d4; Resource Dice −4 next turn"
    }
  },
  {
    id: "visitingCelebrity",
    aoNId: 39,
    name: "Visiting Celebrity",
    modifier: 1,
    traits: ["beneficial", "settlement"],
    location: "A random settlement",
    skill: "arts",
    leader: "emissary",
    outcomes: {
      cs: "Choose two: +4 Resource Dice next turn, +1d6 Luxuries, Unrest −1d6",
      s: "Choose one",
      f: "Unrest −1",
      cf: "Unrest +1d4; next occurrence modifier +2"
    },
    effects: {
      f: { unrest: -1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" } }
    }
  },
  {
    id: "wealthyImmigrant",
    aoNId: 40,
    name: "Wealthy Immigrant",
    modifier: 2,
    traits: ["beneficial", "continuous", "settlement"],
    location: "The capital (permission required; refusal → modifier +1 next time)",
    skill: "industry",
    leader: "emissary",
    resolution: "Success, critical success or critical failure",
    outcomes: {
      cs: "Free Noble Villa in the capital (else the largest settlement with room)",
      s: "Free Mansion",
      f: "Still looking",
      cf: "Unrest +1"
    }
  },
  {
    id: "monsterHunt",
    aoNId: 41,
    name: "Monster Hunt",
    modifier: 0,
    traits: ["beneficial"],
    skill: "wilderness",
    leader: "warden",
    source: "companion",
    special: "Requires Amiri; after Chapter 4",
    outcomes: {
      cs: "Huge trophy displayed: +1 Fame/Infamy next turn; Unrest −1d6",
      s: "Large trophy; Unrest −1d4",
      f: "Unrest −1",
      cf: "Unrest +1d4; one Ruin +1; Monster Activity auto-occurs next turn"
    },
    effects: {
      cs: { fame: 1, unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrestRoll: { sign: -1, dice: "1d4" } },
      f: { unrest: -1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "barbarianImmigrants",
    aoNId: 42,
    name: "Barbarian Immigrants",
    modifier: 2,
    traits: ["beneficial"],
    skill: "statecraft",
    leader: "warden",
    source: "companion",
    special: "Requires Amiri; first turn after Chapter 7",
    outcomes: {
      cs: "Unrest −1d6; permanent +2 circumstance vs. Bandit Activity, Monster Activity, Undead Uprising",
      s: "Unrest −1d4; bonus +1",
      f: "Unrest −1",
      cf: "Unrest +1d4; one Ruin +1"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrestRoll: { sign: -1, dice: "1d4" } },
      f: { unrest: -1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "theLocalPaper",
    aoNId: 43,
    name: "The Local Paper",
    modifier: 0,
    traits: ["beneficial"],
    skill: "industry",
    leader: "counselor",
    source: "companion",
    special: "Turn after the first Printing House is built; unlocks the Read All About It activity",
    outcomes: {
      cs: "Unlocks Read All About It; Unrest −1d4; +1 Fame/Infamy next turn",
      s: "Unlocked; Unrest −1",
      f: "Unlocked; Unrest +1",
      cf: "Not launched; Unrest +1d4; Strife +1"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d4" }, fame: 1 },
      s: { unrest: -1 },
      f: { unrest: 1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" }, ruin: { kind: "strife", amount: 1 } }
    }
  },
  {
    id: "specialEdition",
    aoNId: 44,
    name: "Special Edition",
    modifier: 0,
    traits: ["beneficial"],
    skill: "arts",
    leader: "counselor",
    source: "companion",
    special: "Requires a Printing House; at most twice per year",
    outcomes: {
      cs: "+2 Resource Dice and +1d4 Luxuries next turn",
      s: "+1 Resource Die next turn",
      f: "Nothing",
      cf: "One Ruin +1"
    },
    effects: {
      cs: { resourceDice: 2, commodity: { type: "luxuries", dice: "1d4" } },
      s: { resourceDice: 1 },
      cf: { ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "goblinBacklash",
    aoNId: 45,
    name: "Goblin Backlash",
    modifier: -2,
    traits: ["continuous", "dangerous"],
    skill: "politics",
    leader: "ruler",
    source: "companion",
    special: "Famous kingdom with Nok-Nok in a leadership role; −2 circumstance while he is chaotic evil",
    resolution: "Critical success, or removing Nok-Nok (re-installing him later → recurs at +1 level)",
    outcomes: {
      cs: "Permanent +1 circumstance to New Leadership, Quell Unrest, Pledge of Fealty",
      s: "Grumbling continues",
      f: "Unrest +1",
      cf: "Unrest +1d4; an Assassination Attempt on Nok-Nok follows immediately"
    },
    effects: {
      f: { unrest: 1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" } }
    }
  }
];

/** d% → random event, Rules.aspx?ID=1843 */
export const RANDOM_EVENT_TABLE: readonly { min: number; max: number; id: string }[] = [
  { min: 1, max: 3, id: "archaeologicalFind" },
  { min: 4, max: 5, id: "assassinationAttempt" },
  { min: 6, max: 7, id: "banditActivity" },
  { min: 8, max: 10, id: "boomtown" },
  { min: 11, max: 14, id: "buildingDemand" },
  { min: 15, max: 17, id: "cropFailure" },
  { min: 18, max: 19, id: "cultActivity" },
  { min: 20, max: 22, id: "diplomaticOverture" },
  { min: 23, max: 25, id: "discovery" },
  { min: 26, max: 27, id: "drugDen" },
  { min: 28, max: 28, id: "economicSurge" },
  { min: 29, max: 31, id: "expansionDemand" },
  { min: 32, max: 34, id: "festiveInvitation" },
  { min: 35, max: 37, id: "feud" },
  { min: 38, max: 39, id: "foodShortage" },
  { min: 40, max: 42, id: "foodSurplus" },
  { min: 43, max: 44, id: "goodWeather" },
  { min: 45, max: 46, id: "inquisition" },
  { min: 47, max: 49, id: "justicePrevails" },
  { min: 50, max: 51, id: "landRush" },
  { min: 52, max: 54, id: "localDisaster" },
  { min: 55, max: 57, id: "monsterActivity" },
  { min: 58, max: 58, id: "naturalDisaster" },
  { min: 59, max: 61, id: "naturesBlessing" },
  { min: 62, max: 64, id: "newSubjects" },
  { min: 65, max: 67, id: "noblesseOblige" },
  { min: 68, max: 70, id: "outstandingSuccess" },
  { min: 71, max: 72, id: "pilgrimage" },
  { min: 73, max: 74, id: "plague" },
  { min: 75, max: 78, id: "politicalCalm" },
  { min: 79, max: 81, id: "publicScandal" },
  { min: 82, max: 82, id: "remarkableTreasure" },
  { min: 83, max: 83, id: "sacrifices" },
  { min: 84, max: 85, id: "sensationalCrime" },
  { min: 86, max: 90, id: "squatters" },
  { min: 91, max: 92, id: "undeadUprising" },
  { min: 93, max: 95, id: "unexpectedFind" },
  { min: 96, max: 97, id: "vandals" },
  { min: 98, max: 99, id: "visitingCelebrity" },
  { min: 100, max: 100, id: "wealthyImmigrant" }
];
