// Pathfinder 2e Kingmaker activities; reference: docs/plans/kingmaker-kingdom-activities.md
// Outcome text is condensed from the Kingmaker Adventure Path (AoN Actions IDs 1371–1411).
// Phase 4 will compile outcomes into effect objects; until then they are display text.

import type { ActivityStep, ActivityTrait, KingdomEffect, KingdomSkill } from "@/types/kingdom";

export const STEP_LABELS: Record<ActivityStep, string> = {
  upkeep1: "Upkeep 1 — Assign Leadership Roles",
  commerce1: "Commerce 1 — Collect Taxes",
  commerce2: "Commerce 2 — Approve Expenses",
  commerce3: "Commerce 3 — Tap Commodities",
  commerce4: "Commerce 4 — Manage Trade Agreements",
  activity1: "Activity 1 — Leadership Activities",
  activity2: "Activity 2 — Region Activities",
  activity3: "Activity 3 — Civic Activities"
};

export interface ActivityDef {
  id: string;
  name: string;
  aoNId: number;
  page: number;
  step: ActivityStep;
  traits: ActivityTrait[];
  skills: KingdomSkill[];
  /** conditions on the skill alternatives */
  skillNote?: string;
  trainedOnly?: boolean;
  /** display rule, e.g. "Control DC", "Control DC + 2", "DC 20", "Negotiation DC" */
  dc: string;
  cost?: string;
  requirements?: string;
  outcomes: { cs: string; s: string; f: string; cf: string };
  /** deterministic consequences; absent where the outcome needs a target/choice beyond the UI */
  effects?: Partial<Record<"cs" | "s" | "f" | "cf", KingdomEffect>>;
  special?: string;
}

export const ACTIVITIES: readonly ActivityDef[] = [
  {
    id: "newLeadership",
    name: "New Leadership",
    aoNId: 1378,
    page: 520,
    step: "upkeep1",
    traits: ["upkeep", "downtime"],
    skills: ["intrigue", "politics", "statecraft", "warfare"],
    skillNote:
      "+2 circumstance: Intrigue → Emissary/Treasurer · Politics → Counselor/Ruler · Statecraft → Magister/Viceroy · Warfare → General/Warden. Assigning a Ruler: −4 and +1 Unrest unless critical success",
    dc: "Control DC",
    requirements: "Assign or change a leader, or reselect invested roles (any result but critical failure)",
    outcomes: {
      cs: "Leader provides role benefits immediately; +1 circumstance on their Kingdom checks until end of next turn",
      s: "Leader provides role benefits immediately",
      f: "Leader −1 circumstance on their Activity-phase checks; may retry a Loyalty-based basic check each turn to remove it",
      cf: "Role treated as vacant; reassign next turn; +1 Unrest"
    }
  },
  {
    id: "collectTaxes",
    name: "Collect Taxes",
    aoNId: 1410,
    page: 530,
    step: "commerce1",
    traits: ["commerce", "downtime"],
    skills: ["trade"],
    trainedOnly: true,
    dc: "Control DC",
    special: "Alternatively skip: DC 11 flat check → Unrest −1",
    outcomes: {
      cs: "+2 circumstance to Economy-based checks this turn",
      s: "+1 circumstance to Economy-based checks; if collected last turn, +1 Unrest",
      f: "As success, but +1 Unrest (+2 if collected last turn)",
      cf: "+2 Unrest; +1 to one Ruin"
    }
  },
  {
    id: "improveLifestyle",
    name: "Improve Lifestyle",
    aoNId: 1402,
    page: 527,
    step: "commerce2",
    traits: ["commerce", "downtime"],
    skills: ["politics"],
    dc: "Control DC",
    outcomes: {
      cs: "+2 circumstance to Culture-based checks this turn",
      s: "+1 circumstance to Culture-based checks this turn",
      f: "As success, plus −1 circumstance to Economy-based checks this turn",
      cf: "−1 circumstance to Economy-based checks this turn; +1 Unrest; +1 to a Ruin of choice"
    }
  },
  {
    id: "tapTreasury",
    name: "Tap Treasury",
    aoNId: 1404,
    page: 528,
    step: "commerce2",
    traits: ["commerce", "downtime"],
    skills: ["statecraft"],
    dc: "Control DC",
    special: "After a success, future attempts are worsened two degrees until repaid via Capital Investment",
    outcomes: {
      cs: "Withdraw funds (CRB Table 10-9 'Currency per Additional PC' at kingdom level) or fund the event",
      s: "As critical success, but −1 circumstance to Economy-based checks until end of next turn",
      f: "No funds; −1 circumstance to Loyalty- and Economy-based checks until end of next turn",
      cf: "As failure, plus +1 Unrest and +1 to a Ruin of choice"
    }
  },
  {
    id: "tradeCommodities",
    name: "Trade Commodities",
    aoNId: 1396,
    page: 525,
    step: "commerce3",
    traits: ["commerce", "downtime"],
    skills: ["industry"],
    dc: "Control DC",
    cost: "up to 4 of one Commodity",
    special: "+1 circumstance when trading with a group you have diplomatic relations with",
    outcomes: {
      cs: "+2 bonus Resource Dice per point traded (next turn)",
      s: "+1 bonus Resource Die per point traded (next turn)",
      f: "+1 bonus Resource Die (next turn); if traded last turn, +1 Unrest",
      cf: "No bonus dice (Commodity still spent)"
    }
  },
  {
    id: "manageTradeAgreements",
    name: "Manage Trade Agreements",
    aoNId: 1408,
    page: 529,
    step: "commerce4",
    traits: ["commerce", "downtime"],
    skills: ["trade"],
    dc: "Control DC (+5 if managed last turn)",
    cost: "2 RP per agreement",
    outcomes: {
      cs: "Next turn: +1 bonus Resource Die and 1 Commodity per agreement (≤ half Luxuries)",
      s: "Choose the dice or the Commodities",
      f: "1 RP per agreement next turn",
      cf: "No benefit; cannot Manage Trade Agreements for 1 turn"
    }
  },
  {
    id: "capitalInvestment",
    name: "Capital Investment",
    aoNId: 1407,
    page: 529,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["trade"],
    dc: "Control DC",
    requirements:
      "Within influence of a settlement with a Bank; invest CRB Table 10-9 'Currency per Additional PC' at kingdom level (less → automatic critical failure; more → lost)",
    special: "Repaying Tap Treasury requires no roll",
    outcomes: {
      cs: "Roll 4 Resource Dice → RP",
      s: "Roll 2 Resource Dice → RP",
      f: "1d4 RP",
      cf: "Either roll 1 RD → RP and raise Crime by that much, or 0 RP and Crime +1"
    }
  },
  {
    id: "celebrateHoliday",
    name: "Celebrate Holiday",
    aoNId: 1395,
    page: 524,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["folklore"],
    dc: "Control DC (+4 if celebrated last turn)",
    outcomes: {
      cs: "+2 circumstance to Loyalty-based checks until end of next turn",
      s: "+1 circumstance to Loyalty-based checks until end of next turn; roll 1 RD and spend that RP (unable → treat as critical failure)",
      f: "Roll 1 RD and spend that RP (unable → treat as critical failure)",
      cf: "Resource Dice −4 next turn; −1 circumstance to Loyalty-based checks until end of next turn"
    }
  },
  {
    id: "clandestineBusiness",
    name: "Clandestine Business",
    aoNId: 1399,
    page: 526,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["intrigue"],
    trainedOnly: true,
    dc: "Control DC (+2 per consecutive turn, −1 per turn skipped, floor Control DC)",
    outcomes: {
      cs: "Roll 2 RD → RP and +1d4 Luxuries",
      s: "Either 2 RD → RP or +1d4 Luxuries; +1 Unrest",
      f: "Roll 1 RD → RP; +1 Unrest; Corruption +1",
      cf: "Nothing gained; +1d6 Unrest; Corruption +2; +1 to another Ruin"
    }
  },
  {
    id: "craftLuxuries",
    name: "Craft Luxuries",
    aoNId: 1385,
    page: 522,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["arts"],
    dc: "Control DC",
    cost: "roll 1 RD, spend that RP",
    outcomes: {
      cs: "+1d4 Luxuries",
      s: "+1 Luxuries",
      f: "Nothing",
      cf: "+1 to a Ruin"
    },
    effects: {
      cs: { commodity: { type: "luxuries", dice: "1d4" } },
      s: { commodity: { type: "luxuries", amount: 1 } },
      cf: { ruin: { kind: "choice", amount: 1 } }
    }
  },
  {
    id: "createAMasterpiece",
    name: "Create a Masterpiece",
    aoNId: 1386,
    page: 522,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["arts"],
    trainedOnly: true,
    dc: "Control DC",
    special: "Once per turn, kingdom-wide",
    outcomes: {
      cs: "+1 Fame/Infamy now and +1 next turn; roll 2 RD → RP",
      s: "+1 Fame/Infamy",
      f: "Nothing",
      cf: "−1 Fame/Infamy; if none, +1d4 Unrest"
    },
    effects: {
      cs: { fame: 1, rpDice: 2 },
      s: { fame: 1 },
      cf: { fame: -1 }
    }
  },
  {
    id: "creativeSolution",
    name: "Creative Solution",
    aoNId: 1403,
    page: 527,
    step: "activity1",
    traits: ["leadership", "downtime", "fortune"],
    skills: ["scholarship"],
    dc: "Control DC",
    special: "Cannot combine with Supernatural Solution on the same check",
    outcomes: {
      cs: "Bank a reroll (+2 circumstance, must keep) on any Kingdom check this turn; unused → +10 XP",
      s: "As critical success, but pay 1d4 RP now",
      f: "Pay 2d6 RP; no benefit",
      cf: "As failure, plus −1 circumstance to Culture-based checks until end of next turn"
    }
  },
  {
    id: "establishTradeAgreement",
    name: "Establish Trade Agreement",
    aoNId: 1376,
    page: 519,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["trade", "boating", "magic"],
    skillNote: "Boating if a navigable river connects; Magic at master+; otherwise Trade",
    dc: "Higher of the group's Negotiation DC or Control DC",
    requirements: "Diplomatic relations with the target",
    outcomes: {
      cs: "Agreement established; roll 2 RD → RP",
      s: "Agreement established",
      f: "Roll 2 RD; pay that RP to establish the agreement, else it fails",
      cf: "+1 Unrest; −1 circumstance to Economy-based checks until end of next turn"
    }
  },
  {
    id: "focusedAttention",
    name: "Focused Attention",
    aoNId: 1377,
    page: 520,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: [
      "agriculture",
      "arts",
      "boating",
      "defense",
      "engineering",
      "exploration",
      "folklore",
      "industry",
      "intrigue",
      "magic",
      "politics",
      "scholarship",
      "statecraft",
      "trade",
      "warfare",
      "wilderness"
    ],
    skillNote: "Aid another leader's check with a chosen skill (+3 with Cooperative Leadership)",
    dc: "DC 20",
    outcomes: {
      cs: "Grant the aided leader +2 circumstance on one check with that skill this turn",
      s: "As critical success",
      f: "No benefit",
      cf: "No benefit"
    }
  },
  {
    id: "hireAdventurers",
    name: "Hire Adventurers",
    aoNId: 1394,
    page: 524,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["exploration"],
    dc: "Control DC + event's level modifier",
    cost: "roll 1 RD, spend that RP (1 RP flat with Practical Magic)",
    requirements: "Only against an ongoing event",
    outcomes: {
      cs: "The continuous event ends",
      s: "+2 circumstance to resolve it next Event phase",
      f: "Further attempts cost 2 RD",
      cf: "Cannot end this event by Hiring Adventurers"
    }
  },
  {
    id: "infiltration",
    name: "Infiltration",
    aoNId: 1398,
    page: 526,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["intrigue"],
    dc: "Control DC",
    outcomes: {
      cs: "Precise intel; on self-espionage choose Unrest −1d4 or one Ruin −1",
      s: "Vague intel; on self-espionage Unrest −1",
      f: "Nothing learned; spies uncompromised",
      cf: "−2 circumstance to all kingdom checks until end of next turn"
    }
  },
  {
    id: "pledgeOfFealty",
    name: "Pledge of Fealty",
    aoNId: 1379,
    page: 520,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["intrigue", "statecraft", "warfare"],
    trainedOnly: true,
    dc: "The group's Negotiation DC",
    outcomes: {
      cs: "Group joins with its listed boon; unclaimed hex claimed (+10 XP, Size +1); non-contiguous → secondary territory",
      s: "Group joins (no claim); roll 1 RD and spend that RP to integrate",
      f: "Refuses for now (+1 Unrest); may retry next turn",
      cf: "Never pledges; +2 Unrest; +1 to a Ruin"
    }
  },
  {
    id: "prognostication",
    name: "Prognostication",
    aoNId: 1401,
    page: 527,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["magic"],
    trainedOnly: true,
    dc: "Control DC",
    outcomes: {
      cs: "If a random event occurs this turn, roll twice and choose; +2 circumstance to resolve it",
      s: "+1 circumstance to resolve random events this turn",
      f: "Nothing",
      cf: "A random event occurs; roll twice, GM picks"
    }
  },
  {
    id: "provideCare",
    name: "Provide Care",
    aoNId: 1389,
    page: 523,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["defense"],
    dc: "Control DC",
    outcomes: {
      cs: "Unrest −1 and one Ruin −1",
      s: "Unrest −1",
      f: "No change",
      cf: "Unrest +1 or one Ruin +1 (choice)"
    },
    effects: {
      cs: { unrest: -1 },
      s: { unrest: -1 },
      cf: { unrest: 1 }
    }
  },
  {
    id: "purchaseCommodities",
    name: "Purchase Commodities",
    aoNId: 1409,
    page: 529,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["trade"],
    dc: "Control DC",
    cost: "4 RP (Luxuries: 8 RP)",
    outcomes: {
      cs: "+4 of the chosen type and +2 of any other (not Luxuries)",
      s: "+2 of the chosen type",
      f: "+1 of the chosen type",
      cf: "Nothing"
    }
  },
  {
    id: "quellUnrest",
    name: "Quell Unrest",
    aoNId: 1380,
    page: 521,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["arts", "folklore", "intrigue", "magic", "politics", "warfare"],
    skillNote: "Never the same skill on consecutive turns; once per turn",
    dc: "Control DC",
    outcomes: {
      cs: "Unrest −1d6",
      s: "Unrest −1",
      f: "No change",
      cf: "Unrest +1d4 or two Ruins +1 each (choice)"
    },
    effects: {
      cs: { unrestRoll: { sign: -1, dice: "1d6" } },
      s: { unrest: -1 },
      cf: { unrestRoll: { sign: 1, dice: "1d4" } }
    }
  },
  {
    id: "relocateCapital",
    name: "Relocate Capital",
    aoNId: 1397,
    page: 525,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["industry"],
    trainedOnly: true,
    dc: "Control DC + 5",
    requirements:
      "Target settlement (not the capital) has a Castle, Palace or Town Hall; all leaders spend all Leadership activities on this; not again for 3 turns",
    outcomes: {
      cs: "Move succeeds without penalty",
      s: "Move succeeds; +1 Unrest",
      f: "+1 Unrest; +1 to two Ruins",
      cf: "Move fails; +1d4 Unrest; +1 to three Ruins and +3 to the fourth"
    }
  },
  {
    id: "repairReputation",
    name: "Repair Reputation",
    aoNId: 1381,
    page: 521,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["arts", "trade", "engineering", "intrigue"],
    trainedOnly: true,
    skillNote: "By target Ruin: Corruption → Arts · Crime → Trade · Decay → Engineering · Strife → Intrigue",
    dc: "Control DC + 2",
    outcomes: {
      cs: "Ruin −2 and its penalty −1 (min 0)",
      s: "Ruin −1",
      f: "No change; cannot target this Ruin for 1 turn",
      cf: "+1d4 Unrest; cannot Repair Reputation for 3 turns"
    }
  },
  {
    id: "requestForeignAid",
    name: "Request Foreign Aid",
    aoNId: 1405,
    page: 528,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["statecraft"],
    trainedOnly: true,
    dc: "Negotiation DC + 2",
    requirements: "Diplomatic relations with the group",
    outcomes: {
      cs: "+4 circumstance on one check this turn (apply after the roll); roll 2 RD → RP (does not convert to XP)",
      s: "Choose: roll 1 RD → RP, or +2 circumstance on a check",
      f: "+1d4 RP at start of next turn",
      cf: "+1d4 Unrest"
    }
  },
  {
    id: "restAndRelax",
    name: "Rest and Relax",
    aoNId: 1382,
    page: 521,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["arts", "boating", "scholarship", "trade", "wilderness"],
    dc: "Control DC (+4 if rested last turn)",
    outcomes: {
      cs: "Unrest −1; next Leadership activity +2 circumstance",
      s: "Unrest −1",
      f: "No benefit",
      cf: "−2 circumstance to next Leadership-activity check"
    },
    effects: {
      cs: { unrest: -1 },
      s: { unrest: -1 }
    }
  },
  {
    id: "sendDiplomaticEnvoy",
    name: "Send Diplomatic Envoy",
    aoNId: 1406,
    page: 528,
    step: "activity1",
    traits: ["leadership", "downtime"],
    skills: ["statecraft"],
    dc: "Negotiation DC (at war: −4 and worsened one degree)",
    outcomes: {
      cs: "Relations established; +2 circumstance with that group until next turn",
      s: "Relations established (first time: 60 XP milestone)",
      f: "Not ready; +2 circumstance if retried next turn",
      cf: "Choose: +1d4 Unrest, Ruin +1, or roll 2 RD and spend that RP; cannot target this group for 3 turns"
    }
  },
  {
    id: "supernaturalSolution",
    name: "Supernatural Solution",
    aoNId: 1400,
    page: 526,
    step: "activity1",
    traits: ["leadership", "downtime", "fortune"],
    skills: ["magic"],
    dc: "Control DC",
    special: "Cannot combine with Creative Solution on the same check",
    outcomes: {
      cs: "Bank a parallel Magic check on any Kingdom check this turn (take the better); unused → +10 XP",
      s: "As critical success, but pay 1d4 RP now",
      f: "Pay 2d6 RP; no benefit",
      cf: "As failure, plus cannot use Supernatural Solution for 2 turns"
    }
  },
  {
    id: "abandonHex",
    name: "Abandon Hex",
    aoNId: 1371,
    page: 518,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["exploration", "wilderness"],
    dc: "Control DC (+1 per extra hex abandoned)",
    requirements: "The hex is controlled",
    special: "Unrest doubled if the hex holds a settlement; such settlements become Freeholds",
    outcomes: {
      cs: "Size −1 per hex; +1 RP per hex",
      s: "Size −1 per hex; +1 Unrest",
      f: "Size −1 per hex; +2 Unrest; DC 6 flat check or a Squatters event next turn",
      cf: "As failure but +3 Unrest and an automatic Bandit Activity event"
    }
  },
  {
    id: "buildRoads",
    name: "Build Roads",
    aoNId: 1390,
    page: 523,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["engineering"],
    dc: "Control DC",
    cost: "RP by terrain (×2 and a Bridge if a river crosses)",
    requirements: "Hex claimed",
    outcomes: {
      cs: "Road in target hex and one adjacent claimed hex of equal/better terrain (else as success)",
      s: "Road built",
      f: "No road",
      cf: "+1 Unrest"
    }
  },
  {
    id: "claimHex",
    name: "Claim Hex",
    aoNId: 1373,
    page: 518,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["exploration", "intrigue", "magic", "wilderness"],
    dc: "Control DC",
    cost: "1 RP",
    requirements: "Hex Reconnoitered, adjacent to the kingdom, hazards/monsters cleared",
    special: "Max 1/turn at level 1, 2/turn from level 4, 3/turn from level 9",
    outcomes: {
      cs: "Hex claimed (Size +1, +10 XP); may immediately attempt another Region activity",
      s: "Hex claimed (Size +1, +10 XP)",
      f: "Not claimed",
      cf: "Not claimed; −1 circumstance to Stability-based checks until end of next turn"
    },
    effects: {
      cs: { xp: 10 },
      s: { xp: 10 }
    }
  },
  {
    id: "clearHex",
    name: "Clear Hex",
    aoNId: 1374,
    page: 518,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["engineering", "exploration"],
    skillNote: "Engineering to prepare/demolish; Exploration against the DC of the highest-level creature or hazard",
    dc: "Control DC (+2 if hex not part of the kingdom) / creature level DC",
    cost: "RP by terrain (preparation only)",
    special: "Ruins and Structures are preserved for later incorporation",
    outcomes: {
      cs: "Cleared; refund half RP if paid; +2 Luxuries if creatures (not hazards) removed",
      s: "Cleared",
      f: "Not cleared",
      cf: "+1 Unrest"
    }
  },
  {
    id: "establishFarmland",
    name: "Establish Farmland",
    aoNId: 1383,
    page: 522,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["agriculture"],
    dc: "Control DC (plains, 1 RP) / Control DC + 5 (hills, 2 RP)",
    requirements: "Plains or hills predominant; within a settlement's influence",
    outcomes: {
      cs: "Two adjacent Farmland hexes (else as success)",
      s: "One Farmland hex (Consumption −1 while influenced)",
      f: "No Farmland",
      cf: "For 2 Event phases: DC 6 flat check or a Crop Failure in this and adjacent hexes"
    }
  },
  {
    id: "establishSettlement",
    name: "Establish Settlement",
    aoNId: 1375,
    page: 519,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["engineering", "industry", "politics", "scholarship"],
    dc: "Control DC",
    requirements: "Hex Cleared, no settlement or Freehold; unable to pay → treat as critical failure",
    special: "Always starts as a village",
    outcomes: {
      cs: "Founded; spend 1d6 RP",
      s: "Founded; spend 3d6 RP",
      f: "Founded; spend 6d6 RP",
      cf: "Not founded"
    }
  },
  {
    id: "establishWorkSite",
    name: "Establish Work Site",
    aoNId: 1392,
    page: 524,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["engineering"],
    dc: "Control DC",
    cost: "RP by terrain",
    requirements: "Lumber camps need forest; mines/quarries need hills or mountains",
    outcomes: {
      cs: "Work Site built; yields doubled until end of next turn",
      s: "Work Site built (1 commodity/turn, 2 in a Resource hex)",
      f: "No Work Site",
      cf: "+1 Unrest"
    }
  },
  {
    id: "goFishing",
    name: "Go Fishing",
    aoNId: 1387,
    page: 522,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["boating"],
    dc: "Control DC",
    requirements: "≥1 claimed hex with river or lake",
    outcomes: {
      cs: "+1d4 Food",
      s: "+1 Food",
      f: "Nothing",
      cf: "+1 Unrest"
    },
    effects: {
      cs: { commodity: { type: "food", dice: "1d4" } },
      s: { commodity: { type: "food", amount: 1 } },
      cf: { unrest: 1 }
    }
  },
  {
    id: "fortifyHex",
    name: "Fortify Hex",
    aoNId: 1388,
    page: 523,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["defense"],
    dc: "Control DC",
    cost: "RP by terrain",
    requirements: "Claimed hex without a settlement",
    outcomes: {
      cs: "Refund half RP; Unrest −1",
      s: "Fortified; Unrest −1",
      f: "No fortification",
      cf: "+1 Unrest"
    }
  },
  {
    id: "gatherLivestock",
    name: "Gather Livestock",
    aoNId: 1411,
    page: 530,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["wilderness"],
    dc: "Control DC",
    outcomes: {
      cs: "+1d4 Food",
      s: "+1 Food",
      f: "Nothing",
      cf: "Lose 1d4 Food (or +1 Unrest if none)"
    },
    effects: {
      cs: { commodity: { type: "food", dice: "1d4" } },
      s: { commodity: { type: "food", amount: 1 } },
      cf: { commodityLoss: { type: "food", dice: "1d4" } }
    }
  },
  {
    id: "harvestCrops",
    name: "Harvest Crops",
    aoNId: 1384,
    page: 522,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["agriculture"],
    dc: "Control DC",
    outcomes: {
      cs: "+1d4 Food",
      s: "+1 Food",
      f: "Nothing",
      cf: "Lose 1d4 Food (or +1 Unrest if none)"
    },
    effects: {
      cs: { commodity: { type: "food", dice: "1d4" } },
      s: { commodity: { type: "food", amount: 1 } },
      cf: { commodityLoss: { type: "food", dice: "1d4" } }
    }
  },
  {
    id: "irrigation",
    name: "Irrigation",
    aoNId: 1393,
    page: 524,
    step: "activity2",
    traits: ["region", "downtime"],
    skills: ["engineering"],
    trainedOnly: true,
    dc: "Control DC",
    cost: "RP by terrain",
    requirements: "Control a hex adjacent to a river/lake that itself lacks one",
    outcomes: {
      cs: "Hex gains a river/lake (or undo a prior critical failure); refund half RP",
      s: "Hex gains a river/lake",
      f: "No waterway",
      cf: "+1 Unrest; each Event phase DC 4 flat check (+1 per failed hex) or a Plague; re-attempt to undo"
    }
  },
  {
    id: "buildStructure",
    name: "Build Structure",
    aoNId: 1372,
    page: 518,
    step: "activity3",
    traits: ["civic", "downtime"],
    skills: [
      "agriculture",
      "arts",
      "boating",
      "defense",
      "engineering",
      "exploration",
      "folklore",
      "industry",
      "intrigue",
      "magic",
      "politics",
      "scholarship",
      "statecraft",
      "trade",
      "wilderness"
    ],
    skillNote: "Skill, rank and DC per structure entry",
    dc: "Per structure",
    cost: "Structure's RP and Commodity cost (half to repair; +2 item bonus from the existing structure)",
    outcomes: {
      cs: "Built or repaired; refund half the Commodities spent",
      s: "Built or repaired",
      f: "Not built; may retry next turn without repaying",
      cf: "Rubble fills the lots; Demolish before rebuilding"
    }
  },
  {
    id: "demolish",
    name: "Demolish",
    aoNId: 1391,
    page: 523,
    step: "activity3",
    traits: ["civic", "downtime"],
    skills: ["engineering"],
    dc: "Control DC",
    special:
      "Multi-lot structures need multiple demolitions (or a critical success); their lots stop working once demolition begins",
    outcomes: {
      cs: "Demolish an entire multi-lot structure, or recover 1d6 Commodities (Lumber/Stone/Ore) from a single-lot demolition",
      s: "Lot demolished",
      f: "Lot remains Rubble; Demolish again to clear",
      cf: "As failure, plus +1 Unrest"
    }
  }
];
