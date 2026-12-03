import type {
  DowntimeCapitalType,
  PfBuildingDef,
  PfManagerDef,
  PfOrganizationDef,
  PfRoomDef,
  PfTeamDef
} from "@/types/pathfinder-downtime";

/** Purchase and earned costs of one capital point, in gp. */
export const PF_CAPITAL_COSTS: Record<DowntimeCapitalType, { purchase: number; earned: number }> = {
  gp: { purchase: 1, earned: 0 },
  goods: { purchase: 20, earned: 10 },
  influence: { purchase: 30, earned: 15 },
  labor: { purchase: 20, earned: 10 },
  magic: { purchase: 100, earned: 50 }
};

function cost(goods: number, influence: number, labor: number, magic: number, gp: number) {
  return { goods, influence, labor, magic, gp };
}

/** All 22 Pathfinder 1e downtime teams. */
export const PF_TEAMS_CATALOG: Record<string, PfTeamDef> = {
  acolyte: {
    id: "acolyte",
    name: "Acolyte",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 4,
    createCost: cost(2, 2, 2, 3, 440),
    timeDays: 3,
    sizePeople: 1,
    minLevel: 1,
    upgradesFrom: [],
    upgradesTo: ["priest", "sage"],
    description: "A devoted temple attendant who assists the clergy and tends a shrine."
  },
  apprentice: {
    id: "apprentice",
    name: "Apprentice",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 4,
    createCost: cost(2, 2, 1, 4, 520),
    timeDays: 3,
    sizePeople: 1,
    minLevel: 1,
    upgradesFrom: [],
    upgradesTo: ["mage", "sage"],
    description: "A novice spellcaster learning the arcane arts in service to a master."
  },
  archers: {
    id: "archers",
    name: "Archers",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 6,
    createCost: cost(4, 3, 7, 0, 310),
    timeDays: 4,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: ["soldiers"],
    upgradesTo: ["elite_archers"],
    description: "A squad of bow-armed skirmishers trained for ranged combat."
  },
  bureaucrats: {
    id: "bureaucrats",
    name: "Bureaucrats",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 4,
    createCost: cost(2, 4, 2, 0, 200),
    timeDays: 2,
    sizePeople: 5,
    minLevel: 1,
    maxLevel: 3,
    upgradesFrom: ["scofflaws", "soldiers"],
    upgradesTo: [],
    description: "Clerks, scribes, and administrators who keep an organization's affairs in order."
  },
  cavalry: {
    id: "cavalry",
    name: "Cavalry",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 7,
    createCost: cost(8, 3, 8, 0, 410),
    timeDays: 6,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["elite_soldiers", "soldiers"],
    upgradesTo: ["cavalry_archers"],
    description: "Mounted soldiers who fight from horseback with lance and blade."
  },
  cavalry_archers: {
    id: "cavalry_archers",
    name: "Cavalry Archers",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 8,
    createCost: cost(9, 3, 10, 0, 470),
    timeDays: 7,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["cavalry", "elite_archers"],
    upgradesTo: [],
    description: "Horse archers who harass enemies with mobile volleys."
  },
  craftspeople: {
    id: "craftspeople",
    name: "Craftspeople",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 4,
    createCost: cost(3, 2, 4, 0, 200),
    timeDays: 2,
    sizePeople: 3,
    minLevel: 4,
    upgradesFrom: [],
    upgradesTo: [],
    description: "Skilled artisans producing goods with specialized tools and training."
  },
  cutpurses: {
    id: "cutpurses",
    name: "Cutpurses",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 3,
    createCost: cost(0, 3, 1, 0, 110),
    timeDays: 1,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: [],
    upgradesTo: ["robbers"],
    description: "Petty thieves and pickpockets who work the streets and markets."
  },
  driver: {
    id: "driver",
    name: "Driver",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 2,
    createCost: cost(2, 1, 1, 0, 90),
    timeDays: 0,
    sizePeople: 1,
    minLevel: 1,
    upgradesFrom: ["laborers"],
    upgradesTo: ["lackeys"],
    description: "A teamster or coachman who hauls goods and passengers."
  },
  elite_archers: {
    id: "elite_archers",
    name: "Elite Archers",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 7,
    createCost: cost(5, 4, 8, 0, 380),
    timeDays: 6,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["archers", "elite_soldiers"],
    upgradesTo: ["cavalry_archers"],
    description: "Veteran bowmen capable of holding a line with disciplined volleys."
  },
  elite_guards: {
    id: "elite_guards",
    name: "Elite Guards",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 4,
    createCost: cost(3, 1, 4, 0, 170),
    timeDays: 2,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["guards"],
    upgradesTo: ["elite_soldiers"],
    description: "Experienced bodyguards and sentries trained to protect people and property."
  },
  elite_soldiers: {
    id: "elite_soldiers",
    name: "Elite Soldiers",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 6,
    createCost: cost(5, 3, 7, 0, 330),
    timeDays: 5,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["elite_guards", "soldiers"],
    upgradesTo: ["cavalry", "elite_archers"],
    description: "Hardened professional soldiers who form the core of a fighting company."
  },
  guards: {
    id: "guards",
    name: "Guards",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 2,
    createCost: cost(2, 0, 3, 0, 100),
    timeDays: 1,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: ["laborers"],
    upgradesTo: ["elite_guards", "soldiers"],
    description: "Watchmen and gatekeepers who patrol and defend a site."
  },
  laborers: {
    id: "laborers",
    name: "Laborers",
    earningsTypes: ["gp", "labor"],
    earningsBonus: 2,
    createCost: cost(0, 1, 2, 0, 70),
    timeDays: 0,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: [],
    upgradesTo: ["driver", "guards", "lackeys", "sailors", "scofflaws"],
    description: "Unskilled workers who haul, dig, and perform heavy manual labor."
  },
  lackeys: {
    id: "lackeys",
    name: "Lackeys",
    earningsTypes: ["influence", "labor"],
    earningsBonus: 2,
    createCost: cost(1, 2, 2, 0, 120),
    timeDays: 1,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: ["driver", "laborers"],
    upgradesTo: [],
    description: "Loyal servants and aides who run errands and attend their patrons."
  },
  mage: {
    id: "mage",
    name: "Mage",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 7,
    createCost: cost(3, 2, 2, 8, 960),
    timeDays: 7,
    sizePeople: 1,
    minLevel: 3,
    upgradesFrom: ["apprentice"],
    upgradesTo: [],
    description: "A trained wizard or sorcerer capable of casting powerful spells."
  },
  priest: {
    id: "priest",
    name: "Priest",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 7,
    createCost: cost(3, 3, 3, 6, 810),
    timeDays: 7,
    sizePeople: 1,
    minLevel: 3,
    upgradesFrom: ["acolyte"],
    upgradesTo: [],
    description: "An ordained cleric who leads worship and channels divine magic."
  },
  robbers: {
    id: "robbers",
    name: "Robbers",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 4,
    createCost: cost(1, 4, 3, 0, 200),
    timeDays: 3,
    sizePeople: 5,
    minLevel: 3,
    upgradesFrom: ["cutpurses"],
    upgradesTo: [],
    description: "Armed thieves who steal by force and ambush."
  },
  sage: {
    id: "sage",
    name: "Sage",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 5,
    createCost: cost(5, 2, 2, 0, 200),
    timeDays: 4,
    sizePeople: 1,
    minLevel: 3,
    upgradesFrom: ["acolyte", "apprentice"],
    upgradesTo: [],
    description: "A scholar of history, nature, and arcane lore."
  },
  sailors: {
    id: "sailors",
    name: "Sailors",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 2,
    createCost: cost(1, 1, 2, 0, 90),
    timeDays: 0,
    sizePeople: 5,
    minLevel: 2,
    upgradesFrom: ["laborers"],
    upgradesTo: [],
    description: "Crew members who handle rigging and sail a vessel."
  },
  scofflaws: {
    id: "scofflaws",
    name: "Scofflaws",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 2,
    createCost: cost(0, 3, 2, 0, 130),
    timeDays: 1,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: ["laborers"],
    upgradesTo: ["bureaucrats"],
    description: "Small-time crooks who skirt the law for profit."
  },
  soldiers: {
    id: "soldiers",
    name: "Soldiers",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 5,
    createCost: cost(3, 2, 5, 0, 220),
    timeDays: 2,
    sizePeople: 5,
    minLevel: 1,
    upgradesFrom: ["guards"],
    upgradesTo: ["archers", "bureaucrats", "cavalry", "elite_soldiers"],
    description: "Trained infantry who fight in formation and guard settlements."
  }
};

/** All 14 Pathfinder 1e downtime organizations. */
export const PF_ORGANIZATIONS_CATALOG: Record<string, PfOrganizationDef> = {
  artisans_guild: {
    id: "artisans_guild",
    name: "Artisans' Guild",
    createCost: cost(8, 10, 14, 0, 740),
    teams: [
      { teamId: "bureaucrats", count: 1 },
      { teamId: "craftspeople", count: 2 },
      { teamId: "laborers", count: 2 }
    ],
    recommendedBuildingIds: ["guildhall", "exotic_artisan", "smithy", "tannery"],
    description: "A collective of craft masters who share tools, trade secrets, and markets."
  },
  bounty_hunters: {
    id: "bounty_hunters",
    name: "Bounty Hunters",
    createCost: cost(8, 8, 10, 0, 600),
    teams: [
      { teamId: "archers", count: 1 },
      { teamId: "bureaucrats", count: 1 },
      { teamId: "driver", count: 1 }
    ],
    recommendedBuildingIds: ["jail", "barracks", "watchtower"],
    description: "Trackers and archers who pursue fugitives for coin."
  },
  brute_squad: {
    id: "brute_squad",
    name: "Brute Squad",
    createCost: cost(7, 8, 13, 0, 640),
    teams: [
      { teamId: "robbers", count: 1 },
      { teamId: "soldiers", count: 2 }
    ],
    recommendedBuildingIds: ["tavern", "black_market", "barracks"],
    description: "A gang of enforcers and thugs hired to intimidate or break heads."
  },
  cabal: {
    id: "cabal",
    name: "Cabal",
    createCost: cost(16, 12, 8, 24, 3240),
    teams: [
      { teamId: "apprentice", count: 4 },
      { teamId: "mage", count: 1 },
      { teamId: "sage", count: 1 }
    ],
    recommendedBuildingIds: ["casters_tower", "magical_academy", "library"],
    description: "A secret society of spellcasters pursuing arcane power."
  },
  caravan_crew: {
    id: "caravan_crew",
    name: "Caravan Crew",
    createCost: cost(6, 3, 7, 0, 350),
    teams: [
      { teamId: "driver", count: 2 },
      { teamId: "guards", count: 1 },
      { teamId: "laborers", count: 1 }
    ],
    recommendedBuildingIds: ["stable", "inn", "trade_shop"],
    description: "Drivers, guards, and porters who move goods along trade routes."
  },
  cult: {
    id: "cult",
    name: "Cult",
    createCost: cost(15, 11, 17, 18, 2770),
    teams: [
      { teamId: "acolyte", count: 4 },
      { teamId: "guards", count: 2 },
      { teamId: "priest", count: 1 }
    ],
    recommendedBuildingIds: ["shrine", "temple", "monastery", "cathedral"],
    description: "A congregation bound to a hidden deity or forbidden doctrine."
  },
  entourage: {
    id: "entourage",
    name: "Entourage",
    createCost: cost(6, 9, 7, 0, 530),
    teams: [
      { teamId: "bureaucrats", count: 1 },
      { teamId: "driver", count: 1 },
      { teamId: "lackeys", count: 2 }
    ],
    recommendedBuildingIds: ["mansion", "noble_villa", "palace"],
    description: "A noble's retainers, aides, and servants."
  },
  fight_club: {
    id: "fight_club",
    name: "Fight Club",
    createCost: cost(5, 7, 10, 0, 510),
    teams: [
      { teamId: "driver", count: 1 },
      { teamId: "guards", count: 1 },
      { teamId: "laborers", count: 1 },
      { teamId: "lackeys", count: 1 },
      { teamId: "scofflaws", count: 1 }
    ],
    recommendedBuildingIds: ["arena", "tavern", "dance_hall"],
    description: "An underground venue where brawlers and gamblers gather."
  },
  hunting_party: {
    id: "hunting_party",
    name: "Hunting Party",
    createCost: cost(5, 6, 11, 0, 500),
    teams: [
      { teamId: "archers", count: 1 },
      { teamId: "laborers", count: 1 },
      { teamId: "lackeys", count: 1 }
    ],
    recommendedBuildingIds: ["stable", "inn", "house"],
    description: "Trackers and beaters who hunt game for sport or profit."
  },
  mercenary_company: {
    id: "mercenary_company",
    name: "Mercenary Company",
    createCost: cost(18, 13, 25, 6, 1850),
    teams: [
      { teamId: "elite_archers", count: 1 },
      { teamId: "elite_soldiers", count: 2 },
      { teamId: "priest", count: 1 }
    ],
    recommendedBuildingIds: ["barracks", "fort", "garrison"],
    description: "A disciplined company of soldiers available for hire."
  },
  ship_crew: {
    id: "ship_crew",
    name: "Ship Crew",
    createCost: cost(1, 2, 4, 0, 160),
    teams: [
      { teamId: "laborers", count: 1 },
      { teamId: "sailors", count: 1 }
    ],
    recommendedBuildingIds: ["pier", "waterfront"],
    description: "Sailors and laborers who crew a vessel and handle cargo."
  },
  theater_company: {
    id: "theater_company",
    name: "Theater Company",
    createCost: cost(15, 17, 13, 20, 3070),
    teams: [
      { teamId: "apprentice", count: 5 },
      { teamId: "bureaucrats", count: 1 },
      { teamId: "craftspeople", count: 1 },
      { teamId: "laborers", count: 1 }
    ],
    recommendedBuildingIds: ["theater", "dance_hall", "bardic_college"],
    description: "Performers, writers, and stagehands who stage productions."
  },
  thieves_guild: {
    id: "thieves_guild",
    name: "Thieves' Guild",
    createCost: cost(4, 15, 12, 0, 770),
    teams: [
      { teamId: "cutpurses", count: 2 },
      { teamId: "robbers", count: 1 },
      { teamId: "scofflaws", count: 1 },
      { teamId: "soldiers", count: 1 }
    ],
    recommendedBuildingIds: ["guildhall", "black_market", "tavern"],
    description: "An organized ring of thieves, fences, and protectors."
  },
  vagabonds: {
    id: "vagabonds",
    name: "Vagabonds",
    createCost: cost(10, 13, 13, 7, 1550),
    teams: [
      { teamId: "acolyte", count: 1 },
      { teamId: "apprentice", count: 1 },
      { teamId: "cutpurses", count: 1 },
      { teamId: "driver", count: 2 },
      { teamId: "guards", count: 1 },
      { teamId: "laborers", count: 1 },
      { teamId: "scofflaws", count: 1 }
    ],
    recommendedBuildingIds: ["tavern", "inn", "tenement"],
    description: "A drifting band of travelers, peddlers, and opportunists."
  }
};

/** All 77 Pathfinder 1e downtime rooms plus the two augmentations. */
export const PF_ROOMS_CATALOG: Record<string, PfRoomDef> = {
  alchemy_lab: {
    id: "alchemy_lab",
    name: "Alchemy Lab",
    earningsTypes: ["gp", "goods", "magic"],
    earningsBonus: 10,
    createCost: cost(8, 1, 5, 1, 390),
    timeDays: 16,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Counts as alchemist's lab (up to 3 users)",
    capacity: "3 users"
  },
  altar: {
    id: "altar",
    name: "Altar",
    earningsTypes: ["influence"],
    earningsBonus: 3,
    createCost: cost(2, 1, 2, 1, 210),
    timeDays: 4,
    sizeMin: 2,
    sizeMax: 8,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Permanent fixture for consecrate"
  },
  animal_pen: {
    id: "animal_pen",
    name: "Animal Pen",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 8,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: ["habitat"],
    benefit: "Houses 1 Large, 2 Medium, 4 Small, or 8 Tiny creatures",
    capacity: "8 Tiny"
  },
  armory: {
    id: "armory",
    name: "Armory",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(9, 3, 6, 0, 390),
    timeDays: 16,
    sizeMin: 5,
    sizeMax: 15,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Equips 1 Bunks or Guard Post, hastens donning armor"
  },
  artisans_workshop: {
    id: "artisans_workshop",
    name: "Artisan's Workshop",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 10,
    createCost: cost(9, 0, 9, 0, 360),
    timeDays: 20,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Masterwork artisan's tools for one Craft skill (up to 3 users)",
    capacity: "3 users"
  },
  auditorium: {
    id: "auditorium",
    name: "Auditorium",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 15,
    createCost: cost(19, 1, 25, 0, 910),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 100,
    upgradesFrom: ["ballroom"],
    upgradesTo: [],
    benefit: "+2 Perform checks in room"
  },
  ballroom: {
    id: "ballroom",
    name: "Ballroom",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 10,
    createCost: cost(19, 0, 19, 0, 760),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 60,
    upgradesFrom: ["common_room"],
    upgradesTo: ["auditorium"],
    benefit: "+2 Perform checks in room"
  },
  bar: {
    id: "bar",
    name: "Bar",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 10,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 16,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+1 Diplomacy to gather info for 24 hrs after 1 hr spent here"
  },
  bath: {
    id: "bath",
    name: "Bath",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 3,
    createCost: cost(3, 1, 2, 0, 130),
    timeDays: 8,
    sizeMin: 3,
    sizeMax: 6,
    upgradesFrom: ["sauna"],
    upgradesTo: [],
    benefit: "+2 Fort save vs. ongoing disease after 1 hr"
  },
  battle_ring: {
    id: "battle_ring",
    name: "Battle Ring",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 15,
    createCost: cost(18, 4, 16, 0, 800),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 100,
    upgradesFrom: [],
    upgradesTo: ["sports_field"],
    benefit: "1 contestant/day gets +2 Intimidate & performance combat in settlement",
    capacity: "1/day"
  },
  bedroom: {
    id: "bedroom",
    name: "Bedroom",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 3,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 20,
    sizeMin: 4,
    sizeMax: 8,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Sleeps 1–2 people",
    capacity: "1–2 people"
  },
  bell_tower: {
    id: "bell_tower",
    name: "Bell Tower",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 1,
    createCost: cost(11, 3, 7, 0, 450),
    timeDays: 28,
    sizeMin: 9,
    sizeMax: 25,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Heard 1 mile away",
    buildingCapital: true
  },
  book_repository: {
    id: "book_repository",
    name: "Book Repository",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 8,
    createCost: cost(8, 2, 7, 1, 460),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 12,
    upgradesFrom: [],
    upgradesTo: ["magical_repository"],
    benefit: "+3 to one chosen Knowledge check after 1 hr study"
  },
  brewery: {
    id: "brewery",
    name: "Brewery",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 10,
    createCost: cost(9, 2, 7, 0, 380),
    timeDays: 24,
    sizeMin: 12,
    sizeMax: 24,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Beer/ale brewing, winemaking, or distilling"
  },
  bunks: {
    id: "bunks",
    name: "Bunks",
    earningsTypes: ["gp", "labor"],
    earningsBonus: 8,
    createCost: cost(7, 4, 7, 0, 400),
    timeDays: 24,
    sizeMin: 15,
    sizeMax: 35,
    upgradesFrom: [],
    upgradesTo: ["lodging"],
    benefit: "Sleeps up to 10 people",
    capacity: "10 people"
  },
  burial_ground: {
    id: "burial_ground",
    name: "Burial Ground",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 4,
    createCost: cost(4, 3, 4, 1, 350),
    timeDays: 8,
    sizeMin: 20,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: ["crypt"],
    benefit: "Prevents or creates undead (consecrate for +200 gp)"
  },
  cargo: {
    id: "cargo",
    name: "Cargo",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 10,
    createCost: cost(8, 2, 8, 0, 380),
    timeDays: 16,
    sizeMin: 10,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Holds trade goods and cargo on a ship or caravan"
  },
  cell: {
    id: "cell",
    name: "Cell",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(5, 0, 4, 0, 180),
    timeDays: 16,
    sizeMin: 1,
    sizeMax: 9,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Holds 1–4 captives",
    capacity: "1–4 captives"
  },
  ceremonial_room: {
    id: "ceremonial_room",
    name: "Ceremonial Room",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 10,
    createCost: cost(16, 2, 15, 5, 1180),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 100,
    upgradesFrom: ["common_room"],
    upgradesTo: ["throne_room"],
    benefit: "+1 Bluff, Diplomacy, Intimidate during event"
  },
  classroom: {
    id: "classroom",
    name: "Classroom",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 8,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 14,
    sizeMin: 5,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Teaching & lecture hall"
  },
  clockwork_shop: {
    id: "clockwork_shop",
    name: "Clockwork Shop",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 10,
    createCost: cost(9, 0, 9, 0, 360),
    timeDays: 20,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Masterwork tools for Craft (clockwork) (up to 3 users)",
    capacity: "3 users"
  },
  common_room: {
    id: "common_room",
    name: "Common Room",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 7,
    createCost: cost(7, 0, 8, 0, 300),
    timeDays: 16,
    sizeMin: 10,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: ["ballroom", "ceremonial_room", "throne_room"],
    benefit: "General gathering & dining hall"
  },
  confessional: {
    id: "confessional",
    name: "Confessional",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(2, 0, 3, 0, 100),
    timeDays: 4,
    sizeMin: 2,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+4 Stealth to hide from adjoining room"
  },
  courtyard: {
    id: "courtyard",
    name: "Courtyard",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 5,
    createCost: cost(4, 0, 5, 0, 180),
    timeDays: 24,
    sizeMin: 20,
    sizeMax: 40,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Open-air central yard",
    buildingCapital: true
  },
  crypt: {
    id: "crypt",
    name: "Crypt",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 5,
    createCost: cost(5, 3, 5, 2, 490),
    timeDays: 16,
    sizeMin: 8,
    sizeMax: 30,
    upgradesFrom: ["burial_ground"],
    upgradesTo: [],
    benefit: "Doubles duration of corpse-preserving spells"
  },
  defensive_wall: {
    id: "defensive_wall",
    name: "Defensive Wall",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(5, 2, 5, 0, 260),
    timeDays: 12,
    sizeMin: 20,
    sizeMax: 40,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "10-ft wooden wall (Climb DC 14); double price for 20-ft stone (Climb DC 20)"
  },
  dock: {
    id: "dock",
    name: "Dock",
    earningsTypes: ["gp", "goods", "influence", "labor"],
    earningsBonus: 12,
    createCost: cost(7, 2, 6, 0, 320),
    timeDays: 20,
    sizeMin: 10,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Mooring for boats & ships"
  },
  dojo: {
    id: "dojo",
    name: "Dojo",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 8,
    createCost: cost(7, 1, 7, 0, 310),
    timeDays: 20,
    sizeMin: 15,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Training facility for training/retraining (up to 10 people)",
    capacity: "10 people"
  },
  drawbridge: {
    id: "drawbridge",
    name: "Drawbridge",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(8, 2, 5, 0, 320),
    timeDays: 6,
    sizeMin: 4,
    sizeMax: 8,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Hardness 5, 40 hp"
  },
  escape_route: {
    id: "escape_route",
    name: "Escape Route",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(9, 0, 9, 0, 360),
    timeDays: 16,
    sizeMin: 6,
    sizeMax: 12,
    upgradesFrom: ["secret_room"],
    upgradesTo: [],
    benefit: "Concealed exit from the building"
  },
  false_front: {
    id: "false_front",
    name: "False Front",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 2,
    createCost: cost(4, 1, 4, 0, 190),
    timeDays: 12,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: ["storage"],
    benefit: "+5 Perception & Sense Motive DCs to spot true nature"
  },
  farmland: {
    id: "farmland",
    name: "Farmland",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 10,
    createCost: cost(15, 0, 15, 0, 600),
    timeDays: 20,
    sizeMin: 60,
    sizeMax: 100,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Cultivated crops or pasture"
  },
  forge: {
    id: "forge",
    name: "Forge",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 10,
    createCost: cost(9, 1, 8, 0, 370),
    timeDays: 20,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Masterwork artisan's tools for smithing (up to 3 users)",
    capacity: "3 users"
  },
  game_room: {
    id: "game_room",
    name: "Game Room",
    earningsTypes: ["gp"],
    earningsBonus: 10,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 16,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Crime +1, Danger +10 (0 if legal only)"
  },
  garden: {
    id: "garden",
    name: "Garden",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 8,
    createCost: cost(5, 0, 4, 0, 180),
    timeDays: 12,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: ["greenhouse"],
    benefit: "Herbs, flowers, or vegetables"
  },
  gatehouse: {
    id: "gatehouse",
    name: "Gatehouse",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(15, 3, 12, 0, 630),
    timeDays: 40,
    sizeMin: 8,
    sizeMax: 12,
    upgradesFrom: ["gauntlet", "guard_post"],
    upgradesTo: [],
    benefit: "Defenders get +1 initiative & Perception"
  },
  gauntlet: {
    id: "gauntlet",
    name: "Gauntlet",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(4, 0, 4, 0, 160),
    timeDays: 10,
    sizeMin: 4,
    sizeMax: 8,
    upgradesFrom: [],
    upgradesTo: ["gatehouse"],
    benefit: "Defenders get improved cover"
  },
  greenhouse: {
    id: "greenhouse",
    name: "Greenhouse",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 12,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 16,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: ["garden"],
    upgradesTo: [],
    benefit: "Year-round exotic plant cultivation"
  },
  guard_post: {
    id: "guard_post",
    name: "Guard Post",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 4,
    createCost: cost(7, 2, 6, 0, 320),
    timeDays: 20,
    sizeMin: 6,
    sizeMax: 10,
    upgradesFrom: ["tollbooth"],
    upgradesTo: ["gatehouse"],
    benefit: "Defenders get +1 initiative & Perception"
  },
  habitat: {
    id: "habitat",
    name: "Habitat",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 12,
    createCost: cost(18, 3, 17, 0, 790),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 60,
    upgradesFrom: ["animal_pen", "stall"],
    upgradesTo: [],
    benefit: "Houses exotic creatures or beasts"
  },
  hatchery: {
    id: "hatchery",
    name: "Hatchery",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 5,
    createCost: cost(4, 1, 3, 0, 170),
    timeDays: 10,
    sizeMin: 2,
    sizeMax: 6,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Incubates eggs / small animals"
  },
  infirmary: {
    id: "infirmary",
    name: "Infirmary",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 8,
    createCost: cost(6, 1, 6, 1, 370),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 12,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Counts as healer's kit for up to 2 healers",
    capacity: "2 healers"
  },
  kitchen: {
    id: "kitchen",
    name: "Kitchen",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 4,
    createCost: cost(4, 0, 4, 0, 160),
    timeDays: 12,
    sizeMin: 2,
    sizeMax: 6,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Food preparation"
  },
  labyrinth: {
    id: "labyrinth",
    name: "Labyrinth",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 5,
    createCost: cost(15, 0, 15, 0, 600),
    timeDays: 30,
    sizeMin: 40,
    sizeMax: 100,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Maze defenses & confusion"
  },
  laundry: {
    id: "laundry",
    name: "Laundry",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 3,
    createCost: cost(3, 0, 3, 0, 120),
    timeDays: 8,
    sizeMin: 2,
    sizeMax: 6,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+1 Fort save vs. contracting disease in settlement"
  },
  lavatory: {
    id: "lavatory",
    name: "Lavatory",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(3, 0, 3, 0, 120),
    timeDays: 4,
    sizeMin: 1,
    sizeMax: 4,
    upgradesFrom: ["shack"],
    upgradesTo: [],
    benefit: "+2 Fort save vs. contracting disease in settlement"
  },
  leather_workshop: {
    id: "leather_workshop",
    name: "Leather Workshop",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 10,
    createCost: cost(7, 1, 7, 0, 310),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 10,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Masterwork tools for leatherworking (up to 3 users)",
    capacity: "3 users"
  },
  lodging: {
    id: "lodging",
    name: "Lodging",
    earningsTypes: ["gp"],
    earningsBonus: 12,
    createCost: cost(10, 1, 10, 0, 430),
    timeDays: 30,
    sizeMin: 20,
    sizeMax: 35,
    upgradesFrom: ["bunks"],
    upgradesTo: [],
    benefit: "Private rooms for up to 10 people",
    capacity: "10 people"
  },
  magical_repository: {
    id: "magical_repository",
    name: "Magical Repository",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 12,
    createCost: cost(9, 3, 8, 3, 730),
    timeDays: 20,
    sizeMin: 4,
    sizeMax: 12,
    upgradesFrom: ["book_repository"],
    upgradesTo: [],
    benefit: "+3 Knowledge (arcana) & Spellcraft (1 hr study), +1 spell research/crafting"
  },
  mill_room: {
    id: "mill_room",
    name: "Mill Room",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 8,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 20,
    sizeMin: 20,
    sizeMax: 30,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Cuts lumber or grinds grain"
  },
  nursery: {
    id: "nursery",
    name: "Nursery",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 6,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 14,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Childcare & infant quarters"
  },
  observation_dome: {
    id: "observation_dome",
    name: "Observation Dome",
    earningsTypes: ["gp", "influence", "magic"],
    earningsBonus: 5,
    createCost: cost(8, 0, 9, 1, 440),
    timeDays: 20,
    sizeMin: 10,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+2 Knowledge (geography, nature, planes) about heavens (1 hr study)"
  },
  office: {
    id: "office",
    name: "Office",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(3, 0, 3, 0, 120),
    timeDays: 8,
    sizeMin: 2,
    sizeMax: 5,
    upgradesFrom: ["storage"],
    upgradesTo: [],
    benefit: "Desk, ledger, and administrative workspace"
  },
  pit: {
    id: "pit",
    name: "Pit",
    earningsTypes: ["gp", "labor"],
    earningsBonus: 1,
    createCost: cost(1, 0, 1, 0, 40),
    timeDays: 2,
    sizeMin: 1,
    sizeMax: 5,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Excavated pit for waste, hides, or holding"
  },
  printer: {
    id: "printer",
    name: "Printer",
    earningsTypes: ["gp", "goods", "influence", "labor"],
    earningsBonus: 8,
    createCost: cost(9, 2, 7, 0, 380),
    timeDays: 20,
    sizeMin: 5,
    sizeMax: 16,
    upgradesFrom: ["scriptorium"],
    upgradesTo: [],
    benefit: "Masterwork artisan's tools for writing/printing (up to 3 users)",
    capacity: "3 users"
  },
  reliquary: {
    id: "reliquary",
    name: "Reliquary",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 5,
    createCost: cost(4, 0, 4, 1, 260),
    timeDays: 12,
    sizeMin: 1,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: ["vault"],
    benefit: "+1 Knowledge (religion) on stored relics"
  },
  reservoir_system: {
    id: "reservoir_system",
    name: "Reservoir System",
    earningsTypes: ["gp", "influence", "labor"],
    earningsBonus: 10,
    createCost: cost(10, 0, 10, 0, 400),
    timeDays: 40,
    sizeMin: 25,
    sizeMax: 50,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Interconnected water storage for plumbing / drought"
  },
  sanctum: {
    id: "sanctum",
    name: "Sanctum",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(2, 1, 1, 1, 190),
    timeDays: 6,
    sizeMin: 1,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+1 Will save after 4 hrs prayer/meditation"
  },
  sauna: {
    id: "sauna",
    name: "Sauna",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 3,
    createCost: cost(3, 0, 3, 0, 120),
    timeDays: 8,
    sizeMin: 2,
    sizeMax: 5,
    upgradesFrom: [],
    upgradesTo: ["bath"],
    benefit: "+1 vs. ongoing disease & negative levels (24 hrs after 1 hr)"
  },
  scriptorium: {
    id: "scriptorium",
    name: "Scriptorium",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 5,
    createCost: cost(7, 2, 6, 0, 320),
    timeDays: 16,
    sizeMin: 5,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: ["printer"],
    benefit: "Masterwork tools for writing (up to 3 users)",
    capacity: "3 users"
  },
  scrying_room: {
    id: "scrying_room",
    name: "Scrying Room",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 2,
    createCost: cost(6, 1, 5, 3, 550),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+1 DC for scrying / locate creature"
  },
  secret_room: {
    id: "secret_room",
    name: "Secret Room",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(5, 0, 6, 0, 220),
    timeDays: 16,
    sizeMin: 6,
    sizeMax: 10,
    upgradesFrom: ["vault"],
    upgradesTo: ["escape_route"],
    benefit: "Concealed room/passage (DC 20 Perception)"
  },
  sewer_access: {
    id: "sewer_access",
    name: "Sewer Access",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(2, 1, 2, 0, 110),
    timeDays: 4,
    sizeMin: 4,
    sizeMax: 6,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Sewer Escape Route; connects Lavatories for +2 Fort vs. disease"
  },
  shack: {
    id: "shack",
    name: "Shack",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(3, 0, 2, 0, 100),
    timeDays: 3,
    sizeMin: 2,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: ["lavatory", "storage"],
    benefit: "Basic wooden shelter"
  },
  sitting_room: {
    id: "sitting_room",
    name: "Sitting Room",
    earningsTypes: ["influence"],
    earningsBonus: 4,
    createCost: cost(12, 0, 12, 0, 480),
    timeDays: 24,
    sizeMin: 6,
    sizeMax: 10,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Bonus on Bluff, Diplomacy, Intimidate, Knowledge (local), Perform"
  },
  sports_field: {
    id: "sports_field",
    name: "Sports Field",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 10,
    createCost: cost(17, 3, 18, 0, 790),
    timeDays: 20,
    sizeMin: 40,
    sizeMax: 100,
    upgradesFrom: ["battle_ring"],
    upgradesTo: [],
    benefit: "Outdoor athletics, jousting, or war games venue"
  },
  stall: {
    id: "stall",
    name: "Stall",
    earningsTypes: ["gp", "goods", "labor"],
    earningsBonus: 8,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 16,
    sizeMin: 6,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: ["habitat"],
    benefit: "Houses 1–2 Large domestic mounts",
    capacity: "2 Large"
  },
  statue: {
    id: "statue",
    name: "Statue",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 1,
    createCost: cost(1, 0, 2, 0, 60),
    timeDays: 2,
    sizeMin: 1,
    sizeMax: 9,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Public memorial or art display"
  },
  storage: {
    id: "storage",
    name: "Storage",
    earningsTypes: ["gp"],
    earningsBonus: 2,
    createCost: cost(3, 0, 3, 0, 120),
    timeDays: 8,
    sizeMin: 4,
    sizeMax: 8,
    upgradesFrom: ["false_front", "shack"],
    upgradesTo: ["office", "vault"],
    benefit: "Secure storage with average lock"
  },
  storefront: {
    id: "storefront",
    name: "Storefront",
    earningsTypes: ["gp", "goods", "influence", "labor", "magic"],
    earningsBonus: 5,
    createCost: cost(5, 1, 3, 0, 190),
    timeDays: 12,
    sizeMin: 2,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Retail counter, ledger, and shelves",
    buildingCapital: true
  },
  summoning_chamber: {
    id: "summoning_chamber",
    name: "Summoning Chamber",
    earningsTypes: ["magic"],
    earningsBonus: 3,
    createCost: cost(11, 4, 10, 5, 1040),
    timeDays: 28,
    sizeMin: 6,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+3 Knowledge (planes) and Cha/Diplomacy/Intimidate with called/summoned creatures"
  },
  throne_room: {
    id: "throne_room",
    name: "Throne Room",
    earningsTypes: ["influence"],
    earningsBonus: 15,
    createCost: cost(25, 5, 25, 5, 1650),
    timeDays: 40,
    sizeMin: 40,
    sizeMax: 80,
    upgradesFrom: ["ceremonial_room", "common_room"],
    upgradesTo: [],
    benefit: "+1 Bluff, Diplomacy, Intimidate, Knowledge (local), Perform for 24 hrs after 1 hr audience"
  },
  tollbooth: {
    id: "tollbooth",
    name: "Tollbooth",
    earningsTypes: ["gp", "goods"],
    earningsBonus: 4,
    createCost: cost(2, 1, 2, 0, 110),
    timeDays: 6,
    sizeMin: 2,
    sizeMax: 4,
    upgradesFrom: [],
    upgradesTo: ["guard_post"],
    benefit: "Road/bridge fee checkpoint"
  },
  torture_chamber: {
    id: "torture_chamber",
    name: "Torture Chamber",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(7, 3, 5, 0, 330),
    timeDays: 20,
    sizeMin: 6,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Bonus on Intimidate checks"
  },
  trophy_room: {
    id: "trophy_room",
    name: "Trophy Room",
    earningsTypes: ["gp", "influence"],
    earningsBonus: 5,
    createCost: cost(6, 1, 5, 0, 250),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Displays monster trophies and treasures"
  },
  vault: {
    id: "vault",
    name: "Vault",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 8,
    upgradesFrom: ["reliquary", "storage"],
    upgradesTo: ["secret_room"],
    benefit: "Iron door with good lock for valuables/artifacts"
  },
  war_room: {
    id: "war_room",
    name: "War Room",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 16,
    sizeMin: 4,
    sizeMax: 12,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Planning bonus applies to two skill checks instead of one"
  },
  workstation: {
    id: "workstation",
    name: "Workstation",
    earningsTypes: ["gp", "goods", "influence"],
    earningsBonus: 8,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 16,
    sizeMin: 8,
    sizeMax: 16,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Masterwork artisan's tools for one Craft/Profession (up to 3 users)",
    capacity: "3 users"
  },
  furnishings: {
    id: "furnishings",
    name: "Furnishings",
    earningsTypes: [],
    earningsBonus: 5,
    createCost: cost(9, 0, 6, 0, 300),
    timeDays: 20,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "Luxury decor adding +5 to room's capital check",
    augmentation: true
  },
  fortification: {
    id: "fortification",
    name: "Fortification",
    earningsTypes: [],
    earningsBonus: 0,
    createCost: cost(8, 0, 7, 0, 300),
    timeDays: 30,
    upgradesFrom: [],
    upgradesTo: [],
    benefit: "+2 wall hardness, strong wooden doors (hardness 5, 20 hp), fire resistance 5",
    augmentation: true
  }
};

/** All 59 Pathfinder 1e downtime buildings. */
export const PF_BUILDINGS_CATALOG: Record<string, PfBuildingDef> = {
  academy: {
    id: "academy",
    name: "Academy",
    description: "An institution of higher learning.",
    rooms: [
      { roomId: "alchemy_lab", count: 1 },
      { roomId: "bath", count: 2 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "greenhouse", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "observation_dome", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 }
    ],
    referenceCost: cost(120, 16, 109, 3, 5360)
  },
  alchemist: {
    id: "alchemist",
    name: "Alchemist",
    description: "Laboratory and home for a creator of potions, poisons, and alchemical items.",
    rooms: [
      { roomId: "alchemy_lab", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(48, 2, 41, 1, 1940)
  },
  arena: {
    id: "arena",
    name: "Arena",
    description: "Large public structure for competitions, demonstrations, team sports, or bloodsports.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "battle_ring", count: 4 },
      { roomId: "game_room", count: 1 },
      { roomId: "infirmary", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(109, 20, 96, 1, 4800)
  },
  bank: {
    id: "bank",
    name: "Bank",
    description: "Secure building for storing coins/valuables and making loans.",
    rooms: [
      { roomId: "guard_post", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "secret_room", count: 1 },
      { roomId: "storefront", count: 1 },
      { roomId: "vault", count: 2 }
    ],
    referenceCost: cost(39, 3, 35, 0, 1570)
  },
  bardic_college: {
    id: "bardic_college",
    name: "Bardic College",
    description: "Center for artistic learning in visual/performing arts, literature, music, and lore.",
    rooms: [
      { roomId: "auditorium", count: 1 },
      { roomId: "bath", count: 2 },
      { roomId: "bedroom", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(107, 13, 109, 1, 4810)
  },
  barracks: {
    id: "barracks",
    name: "Barracks",
    description: "Building to house guards, militias, or other military forces.",
    rooms: [
      { roomId: "armory", count: 2 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bunks", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "dojo", count: 1 },
      { roomId: "guard_post", count: 1 },
      { roomId: "infirmary", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(80, 18, 73, 1, 3700)
  },
  black_market: {
    id: "black_market",
    name: "Black Market",
    description: "Secret shop that buys and sells shady, dangerous, and illicit wares.",
    rooms: [
      { roomId: "armory", count: 1 },
      { roomId: "cell", count: 1 },
      { roomId: "escape_route", count: 1 },
      { roomId: "false_front", count: 1 },
      { roomId: "guard_post", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "secret_room", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "vault", count: 1 }
    ],
    referenceCost: cost(53, 6, 48, 0, 2200)
  },
  brewery: {
    id: "brewery",
    name: "Brewery",
    description: "Building for beer/ale brewing, winemaking, or distilling.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "brewery", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(36, 3, 32, 0, 1450)
  },
  bureau: {
    id: "bureau",
    name: "Bureau",
    description: "Large warren of offices for clerks and record-keepers.",
    rooms: [
      { roomId: "book_repository", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 4 },
      { roomId: "scriptorium", count: 2 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(55, 6, 52, 1, 2420)
  },
  casters_tower: {
    id: "casters_tower",
    name: "Caster's Tower",
    description: "Home and laboratory for a spellcaster.",
    rooms: [
      { roomId: "artisans_workshop", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "cell", count: 1 },
      { roomId: "ceremonial_room", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "magical_repository", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "scrying_room", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(88, 9, 81, 11, 4750)
  },
  castle: {
    id: "castle",
    name: "Castle",
    description: "Elaborate fortified home, noble's retreat, or heart of a settlement's defenses.",
    rooms: [
      { roomId: "armory", count: 2 },
      { roomId: "bedroom", count: 3 },
      { roomId: "bunks", count: 2 },
      { roomId: "cell", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "crypt", count: 1 },
      { roomId: "defensive_wall", count: 4 },
      { roomId: "drawbridge", count: 1 },
      { roomId: "escape_route", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "gatehouse", count: 1 },
      { roomId: "gauntlet", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "stall", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(165, 31, 148, 2, 7390)
  },
  cathedral: {
    id: "cathedral",
    name: "Cathedral",
    description: "Center of religious and spiritual leadership.",
    rooms: [
      { roomId: "altar", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "cell", count: 1 },
      { roomId: "ceremonial_room", count: 1 },
      { roomId: "confessional", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "crypt", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "reliquary", count: 1 },
      { roomId: "sanctum", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(91, 12, 84, 11, 4960)
  },
  courthouse: {
    id: "courthouse",
    name: "Courthouse",
    description: "Building where cases are heard and disputes resolved.",
    rooms: [
      { roomId: "book_repository", count: 1 },
      { roomId: "cell", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "sitting_room", count: 1 }
    ],
    referenceCost: cost(43, 2, 41, 1, 1840)
  },
  dance_hall: {
    id: "dance_hall",
    name: "Dance Hall",
    description: "Establishment for dancing, drinking, and discreet mingling.",
    rooms: [
      { roomId: "ballroom", count: 1 },
      { roomId: "bar", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(53, 1, 53, 0, 2150)
  },
  exotic_artisan: {
    id: "exotic_artisan",
    name: "Exotic Artisan",
    description: "Workshop and home for a magic item creator, fireworks maker, glassblower, etc.",
    rooms: [
      { roomId: "artisans_workshop", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(44, 1, 41, 0, 1730)
  },
  farm: {
    id: "farm",
    name: "Farm",
    description: "A small family farm or ranch.",
    rooms: [
      { roomId: "animal_pen", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "farmland", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "sitting_room", count: 1 }
    ],
    referenceCost: cost(53, 1, 50, 0, 2090)
  },
  fort: {
    id: "fort",
    name: "Fort",
    description: "Fortified outpost for bandits, mercenaries, soldiers, or humanoids.",
    rooms: [
      { roomId: "armory", count: 2 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bunks", count: 2 },
      { roomId: "cell", count: 1 },
      { roomId: "common_room", count: 1, fortified: true },
      { roomId: "courtyard", count: 1 },
      { roomId: "defensive_wall", count: 3 },
      { roomId: "dojo", count: 1 },
      { roomId: "gatehouse", count: 1, fortified: true },
      { roomId: "infirmary", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "war_room", count: 1 }
    ],
    referenceCost: cost(136, 25, 124, 1, 6050)
  },
  garrison: {
    id: "garrison",
    name: "Garrison",
    description: "Large building to house armies, train guards, and recruit militias.",
    rooms: [
      { roomId: "armory", count: 4 },
      { roomId: "bedroom", count: 2 },
      { roomId: "bunks", count: 4 },
      { roomId: "common_room", count: 1 },
      { roomId: "dojo", count: 1 },
      { roomId: "guard_post", count: 1 },
      { roomId: "infirmary", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(126, 32, 112, 1, 5820)
  },
  granary: {
    id: "granary",
    name: "Granary",
    description: "A place to store grain and food.",
    rooms: [{ roomId: "storage", count: 10 }],
    referenceCost: cost(30, 0, 30, 0, 1200)
  },
  graveyard: {
    id: "graveyard",
    name: "Graveyard",
    description: "Plot of land where the dead are buried and honored.",
    rooms: [
      { roomId: "burial_ground", count: 3 },
      { roomId: "crypt", count: 1 },
      { roomId: "statue", count: 1 }
    ],
    referenceCost: cost(18, 12, 19, 5, 1600)
  },
  guildhall: {
    id: "guildhall",
    name: "Guildhall",
    description: "Headquarters for a guild or similar organization.",
    rooms: [
      { roomId: "common_room", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "secret_room", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "workstation", count: 3 }
    ],
    referenceCost: cost(67, 0, 66, 0, 2660)
  },
  herbalist: {
    id: "herbalist",
    name: "Herbalist",
    description: "Workshop and home of a gardener, healer, poisoner, or potion crafter.",
    rooms: [
      { roomId: "artisans_workshop", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "greenhouse", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(52, 1, 48, 0, 2030)
  },
  hospital: {
    id: "hospital",
    name: "Hospital",
    description: "Building designated as a place for healing the sick.",
    rooms: [
      { roomId: "bath", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "infirmary", count: 2 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(45, 4, 43, 2, 2080)
  },
  house: {
    id: "house",
    name: "House",
    description: "Small cottage that houses up to two adults or a new family.",
    rooms: [
      { roomId: "bedroom", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "sewer_access", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(32, 1, 31, 0, 1290)
  },
  inn: {
    id: "inn",
    name: "Inn",
    description: "A place for visitors to stay and rest.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "lodging", count: 1 },
      { roomId: "stall", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(52, 5, 47, 0, 2130)
  },
  jail: {
    id: "jail",
    name: "Jail",
    description: "Fortified structure for confining criminals.",
    rooms: [
      { roomId: "cell", count: 4 },
      { roomId: "guard_post", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "torture_chamber", count: 1 }
    ],
    referenceCost: cost(40, 5, 33, 0, 1610)
  },
  library: {
    id: "library",
    name: "Library",
    description: "Large building containing an archive of books.",
    rooms: [
      { roomId: "book_repository", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(29, 4, 28, 2, 1460)
  },
  luxury_store: {
    id: "luxury_store",
    name: "Luxury Store",
    description: "Shop specializing in expensive wares and luxuries.",
    rooms: [
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1, furnished: true },
      { roomId: "vault", count: 1 }
    ],
    referenceCost: cost(28, 1, 22, 0, 1030)
  },
  magic_shop: {
    id: "magic_shop",
    name: "Magic Shop",
    description: "Shop specializing in magic items, spells, and magical remedies.",
    rooms: [
      { roomId: "office", count: 1 },
      { roomId: "reliquary", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1, furnished: true },
      { roomId: "vault", count: 2 }
    ],
    referenceCost: cost(40, 1, 33, 1, 1590)
  },
  magical_academy: {
    id: "magical_academy",
    name: "Magical Academy",
    description: "Institution for training students in the magical arts.",
    rooms: [
      { roomId: "alchemy_lab", count: 1 },
      { roomId: "bath", count: 2 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "greenhouse", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "magical_repository", count: 1 },
      { roomId: "observation_dome", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 }
    ],
    referenceCost: cost(121, 17, 110, 5, 5630)
  },
  mansion: {
    id: "mansion",
    name: "Mansion",
    description: "Huge manor housing a rich family and its servants.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "bedroom", count: 1, furnished: true },
      { roomId: "bedroom", count: 3 },
      { roomId: "escape_route", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "lodging", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "secret_room", count: 1 },
      { roomId: "sitting_room", count: 1, furnished: true },
      { roomId: "sitting_room", count: 1 },
      { roomId: "stall", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(132, 4, 120, 0, 5160)
  },
  menagerie: {
    id: "menagerie",
    name: "Menagerie",
    description: "Large park stocked with exotic animals and magical beasts.",
    rooms: [
      { roomId: "animal_pen", count: 2 },
      { roomId: "courtyard", count: 1 },
      { roomId: "defensive_wall", count: 4 },
      { roomId: "farmland", count: 1 },
      { roomId: "guard_post", count: 1 },
      { roomId: "habitat", count: 6 },
      { roomId: "hatchery", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "stall", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(200, 33, 188, 0, 8750)
  },
  military_academy: {
    id: "military_academy",
    name: "Military Academy",
    description: "Institution dedicated to the study of war and training elite soldiers/officers.",
    rooms: [
      { roomId: "armory", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "cell", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "dojo", count: 1 },
      { roomId: "greenhouse", count: 1 },
      { roomId: "infirmary", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "lodging", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "war_room", count: 1 }
    ],
    referenceCost: cost(142, 16, 129, 2, 6100)
  },
  mill: {
    id: "mill",
    name: "Mill",
    description: "Building used to cut lumber or grind grain.",
    rooms: [
      { roomId: "mill_room", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(17, 0, 16, 0, 660)
  },
  mint: {
    id: "mint",
    name: "Mint",
    description: "Secure building where coinage is minted and standard weights/measures kept.",
    rooms: [
      { roomId: "artisans_workshop", count: 1 },
      { roomId: "guard_post", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "vault", count: 1, fortified: true },
      { roomId: "vault", count: 1 }
    ],
    referenceCost: cost(49, 2, 45, 0, 1940)
  },
  monastery: {
    id: "monastery",
    name: "Monastery",
    description: "A cloister for meditation and study.",
    rooms: [
      { roomId: "altar", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "crypt", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "sanctum", count: 2 },
      { roomId: "scriptorium", count: 1 }
    ],
    referenceCost: cost(58, 15, 53, 6, 3270)
  },
  monument: {
    id: "monument",
    name: "Monument",
    description: "Statue of a famous person, memorial, or public display of art.",
    rooms: [{ roomId: "statue", count: 1, furnished: true }],
    referenceCost: cost(10, 0, 8, 0, 360)
  },
  museum: {
    id: "museum",
    name: "Museum",
    description: "Place to display modern and historical art and artifacts.",
    rooms: [
      { roomId: "guard_post", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "reliquary", count: 1 },
      { roomId: "statue", count: 2 },
      { roomId: "storage", count: 2 },
      { roomId: "storefront", count: 1 },
      { roomId: "trophy_room", count: 2 },
      { roomId: "vault", count: 1 }
    ],
    referenceCost: cost(47, 5, 43, 1, 2050)
  },
  noble_villa: {
    id: "noble_villa",
    name: "Noble Villa",
    description: "Sprawling manor with luxurious grounds.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "bath", count: 1 },
      { roomId: "bedroom", count: 1, furnished: true },
      { roomId: "bedroom", count: 3 },
      { roomId: "courtyard", count: 2 },
      { roomId: "defensive_wall", count: 4 },
      { roomId: "escape_route", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "gatehouse", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "labyrinth", count: 1 },
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "lodging", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "secret_room", count: 2 },
      { roomId: "sitting_room", count: 1, furnished: true },
      { roomId: "sitting_room", count: 1 },
      { roomId: "stall", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "trophy_room", count: 1 },
      { roomId: "vault", count: 1 }
    ],
    referenceCost: cost(218, 16, 204, 0, 8920)
  },
  observatory: {
    id: "observatory",
    name: "Observatory",
    description: "High dome or tower with optical devices for viewing the heavens.",
    rooms: [
      { roomId: "book_repository", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "observation_dome", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(32, 4, 31, 2, 1580)
  },
  orphanage: {
    id: "orphanage",
    name: "Orphanage",
    description: "Place for taking care of a large number of orphans.",
    rooms: [
      { roomId: "bedroom", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "classroom", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "infirmary", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "nursery", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(63, 7, 62, 1, 2810)
  },
  palace: {
    id: "palace",
    name: "Palace",
    description: "Grand edifice and grounds demonstrating wealth, power, and authority.",
    rooms: [
      { roomId: "altar", count: 1 },
      { roomId: "ballroom", count: 1, furnished: true },
      { roomId: "bar", count: 1 },
      { roomId: "bath", count: 2 },
      { roomId: "bedroom", count: 2, furnished: true },
      { roomId: "bedroom", count: 4 },
      { roomId: "bunks", count: 1 },
      { roomId: "cell", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 2 },
      { roomId: "crypt", count: 1 },
      { roomId: "defensive_wall", count: 6 },
      { roomId: "escape_route", count: 1 },
      { roomId: "garden", count: 1 },
      { roomId: "gatehouse", count: 1 },
      { roomId: "kitchen", count: 2 },
      { roomId: "labyrinth", count: 1 },
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 2 },
      { roomId: "lodging", count: 2 },
      { roomId: "office", count: 1, furnished: true },
      { roomId: "office", count: 1 },
      { roomId: "sanctum", count: 1 },
      { roomId: "secret_room", count: 3 },
      { roomId: "sitting_room", count: 1, furnished: true },
      { roomId: "sitting_room", count: 2 },
      { roomId: "sports_field", count: 1 },
      { roomId: "stall", count: 4 },
      { roomId: "statue", count: 2 },
      { roomId: "storage", count: 6 },
      { roomId: "throne_room", count: 1, furnished: true },
      { roomId: "trophy_room", count: 1 },
      { roomId: "vault", count: 2 },
      { roomId: "war_room", count: 1 }
    ],
    referenceCost: cost(453, 42, 421, 9, 19640)
  },
  pier: {
    id: "pier",
    name: "Pier",
    description: "Warehouses and workshops for docking ships and handling cargo/passengers.",
    rooms: [
      { roomId: "animal_pen", count: 1 },
      { roomId: "dock", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(22, 3, 20, 0, 930)
  },
  school: {
    id: "school",
    name: "School",
    description: "Place for educating children and young adults.",
    rooms: [
      { roomId: "bell_tower", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(58, 5, 53, 0, 2370)
  },
  shop: {
    id: "shop",
    name: "Shop",
    description: "A general store.",
    rooms: [
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(14, 1, 12, 0, 550)
  },
  shrine: {
    id: "shrine",
    name: "Shrine",
    description: "A shrine, idol, sacred grove, or similar holy site.",
    rooms: [
      { roomId: "altar", count: 1 },
      { roomId: "statue", count: 1 }
    ],
    referenceCost: cost(3, 1, 4, 1, 270)
  },
  smithy: {
    id: "smithy",
    name: "Smithy",
    description: "An armorsmith, blacksmith, or weaponsmith.",
    rooms: [
      { roomId: "forge", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 2 }
    ],
    referenceCost: cost(18, 1, 17, 0, 730)
  },
  stable: {
    id: "stable",
    name: "Stable",
    description: "Structure for housing or selling horses and other mounts.",
    rooms: [
      { roomId: "animal_pen", count: 1 },
      { roomId: "farmland", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "stall", count: 2 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(42, 3, 39, 0, 1710)
  },
  stockyard: {
    id: "stockyard",
    name: "Stockyard",
    description: "Barns and pens where herd animals are stored and prepared for slaughterhouses.",
    rooms: [
      { roomId: "animal_pen", count: 4 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "pit", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(42, 4, 37, 0, 1700)
  },
  tannery: {
    id: "tannery",
    name: "Tannery",
    description: "Structure where workers prepare hides and leather.",
    rooms: [
      { roomId: "laundry", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "leather_workshop", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "pit", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(20, 1, 20, 0, 830)
  },
  tavern: {
    id: "tavern",
    name: "Tavern",
    description: "An eating or drinking establishment.",
    rooms: [
      { roomId: "bar", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(22, 1, 22, 0, 910)
  },
  temple: {
    id: "temple",
    name: "Temple",
    description: "Large place of worship dedicated to a deity.",
    rooms: [
      { roomId: "altar", count: 1 },
      { roomId: "bedroom", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "confessional", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "sanctum", count: 1 },
      { roomId: "statue", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(28, 2, 29, 2, 1400)
  },
  tenement: {
    id: "tenement",
    name: "Tenement",
    description: "Flophouse housing a large number of people who pay low rent.",
    rooms: [
      { roomId: "bunks", count: 4 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(41, 16, 41, 0, 2120)
  },
  theater: {
    id: "theater",
    name: "Theater",
    description: "Venue for entertainment such as plays, operas, and concerts.",
    rooms: [
      { roomId: "auditorium", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "secret_room", count: 1 },
      { roomId: "storage", count: 2 },
      { roomId: "storefront", count: 1 }
    ],
    referenceCost: cost(41, 2, 46, 0, 1800)
  },
  town_hall: {
    id: "town_hall",
    name: "Town Hall",
    description: "Public venue for holding town meetings, with storage for town records.",
    rooms: [
      { roomId: "common_room", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "storage", count: 1 }
    ],
    referenceCost: cost(23, 2, 23, 0, 980)
  },
  trade_shop: {
    id: "trade_shop",
    name: "Trade Shop",
    description: "Shop front for a tradesperson such as a baker or butcher.",
    rooms: [
      { roomId: "lavatory", count: 1 },
      { roomId: "storage", count: 1 },
      { roomId: "storefront", count: 1 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(19, 1, 16, 0, 730)
  },
  university: {
    id: "university",
    name: "University",
    description: "An institution of higher learning.",
    rooms: [
      { roomId: "bath", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "book_repository", count: 1 },
      { roomId: "classroom", count: 2 },
      { roomId: "common_room", count: 1 },
      { roomId: "courtyard", count: 1 },
      { roomId: "greenhouse", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "lavatory", count: 1 },
      { roomId: "observation_dome", count: 1 },
      { roomId: "office", count: 2 },
      { roomId: "scriptorium", count: 1 },
      { roomId: "sitting_room", count: 1 },
      { roomId: "statue", count: 1 }
    ],
    referenceCost: cost(94, 10, 88, 2, 4140)
  },
  watchtower: {
    id: "watchtower",
    name: "Watchtower",
    description: "A tall structure that serves as a guard post.",
    rooms: [
      { roomId: "armory", count: 1 },
      { roomId: "bell_tower", count: 1 },
      { roomId: "gatehouse", count: 1 }
    ],
    referenceCost: cost(35, 9, 25, 0, 1470)
  },
  waterfront: {
    id: "waterfront",
    name: "Waterfront",
    description: "Port for waterborne arrival and departure, with shipping and shipbuilding facilities.",
    rooms: [
      { roomId: "animal_pen", count: 2 },
      { roomId: "dock", count: 4 },
      { roomId: "office", count: 1 },
      { roomId: "storage", count: 4 },
      { roomId: "workstation", count: 1 }
    ],
    referenceCost: cost(63, 10, 56, 0, 2680)
  },
  river_barge: {
    id: "river_barge",
    name: "River Barge",
    description: "A shallow-draft cargo boat used on rivers and sheltered coastal waters.",
    vehicleKind: "ship",
    rooms: [
      { roomId: "common_room", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "cargo", count: 2 },
      { roomId: "office", count: 1 },
      { roomId: "kitchen", count: 1 }
    ],
    referenceCost: cost(37, 8, 38, 0, 1740)
  },
  sailing_ship: {
    id: "sailing_ship",
    name: "Sailing Ship",
    description: "A sturdy merchant vessel with cabins, a hold and a small guard complement.",
    vehicleKind: "ship",
    rooms: [
      { roomId: "common_room", count: 1 },
      { roomId: "bunks", count: 2 },
      { roomId: "cargo", count: 3 },
      { roomId: "office", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "armory", count: 1 }
    ],
    referenceCost: cost(61, 17, 59, 0, 2910)
  },
  warship: {
    id: "warship",
    name: "Warship",
    description: "A purpose-built fighting ship with armories, an infirmary and crowded crew quarters.",
    vehicleKind: "ship",
    rooms: [
      { roomId: "common_room", count: 1 },
      { roomId: "bunks", count: 2 },
      { roomId: "cargo", count: 2 },
      { roomId: "office", count: 1 },
      { roomId: "kitchen", count: 1 },
      { roomId: "armory", count: 2 },
      { roomId: "infirmary", count: 1 }
    ],
    referenceCost: cost(68, 19, 63, 1, 3290)
  },
  wagon: {
    id: "wagon",
    name: "Wagon",
    description: "A simple covered wagon for carrying goods and a small crew.",
    vehicleKind: "caravan",
    rooms: [
      { roomId: "bunks", count: 1 },
      { roomId: "cargo", count: 2 },
      { roomId: "office", count: 1 }
    ],
    referenceCost: cost(26, 8, 26, 0, 1280)
  },
  caravan: {
    id: "caravan",
    name: "Caravan",
    description: "A train of pack animals, carts and crew for long overland trade routes.",
    vehicleKind: "caravan",
    rooms: [
      { roomId: "animal_pen", count: 1 },
      { roomId: "bunks", count: 1 },
      { roomId: "cargo", count: 3 },
      { roomId: "office", count: 1 }
    ],
    referenceCost: cost(40, 11, 39, 0, 1910)
  },
  coach: {
    id: "coach",
    name: "Coach",
    description: "A fine passenger coach with a private compartment, a common room and a mounted escort.",
    vehicleKind: "caravan",
    rooms: [
      { roomId: "bedroom", count: 1 },
      { roomId: "common_room", count: 1 },
      { roomId: "cargo", count: 1 },
      { roomId: "office", count: 1 },
      { roomId: "stall", count: 1 }
    ],
    referenceCost: cost(32, 3, 31, 0, 1350)
  }
};

/** All 11 Pathfinder 1e downtime managers. */
export const PF_MANAGERS_CATALOG: Record<string, PfManagerDef> = {
  abbot: {
    id: "abbot",
    name: "Abbot",
    wageGp: 4,
    skills: ["Diplomacy", "Heal", "Knowledge (local)", "Knowledge (religion)"],
    recommendedBuildingIds: ["temple", "cathedral", "monastery"],
    recommendedOrgIds: ["cult"],
    description: "A divine spellcaster who runs a temple, monastery or cult."
  },
  captain: {
    id: "captain",
    name: "Captain",
    wageGp: 5,
    skills: ["Acrobatics", "Diplomacy", "Knowledge (geography)", "Profession (sailor)"],
    recommendedBuildingIds: ["pier", "waterfront", "river_barge", "sailing_ship", "warship"],
    recommendedOrgIds: ["ship_crew"],
    description: "A master sailor who runs a pier, waterfront or shipping operation."
  },
  doctor: {
    id: "doctor",
    name: "Doctor",
    wageGp: 5,
    skills: ["Heal", "Perception", "Sense Motive", "Survival"],
    recommendedBuildingIds: ["hospital", "alchemist", "herbalist"],
    recommendedOrgIds: [],
    description: "A trained healer who runs a hospital, alchemist or herbalist."
  },
  guildmaster_artisans: {
    id: "guildmaster_artisans",
    name: "Guildmaster (Artisans' Guild)",
    wageGp: 3,
    skills: ["Appraise", "Craft (any)", "Diplomacy", "Profession (any)"],
    recommendedBuildingIds: ["guildhall", "smithy"],
    recommendedOrgIds: ["artisans_guild"],
    description: "A skilled artisan who runs a craft guild or workshop."
  },
  guildmaster_thieves: {
    id: "guildmaster_thieves",
    name: "Guildmaster (Thieves' Guild)",
    wageGp: 5,
    skills: ["Appraise", "Bluff", "Disable Device", "Knowledge (local)"],
    recommendedBuildingIds: ["guildhall", "black_market"],
    recommendedOrgIds: ["thieves_guild"],
    description: "A criminal mastermind who runs a thieves' guild or black market."
  },
  headmaster: {
    id: "headmaster",
    name: "Headmaster",
    wageGp: 3,
    skills: ["Diplomacy", "Knowledge (any two)", "Profession (any)"],
    recommendedBuildingIds: ["academy", "bardic_college", "magical_academy", "school", "university"],
    recommendedOrgIds: ["cabal"],
    description: "An educator or scholar who runs a school, academy or cabal."
  },
  innkeeper: {
    id: "innkeeper",
    name: "Innkeeper",
    wageGp: 2,
    skills: ["Appraise", "Diplomacy", "Knowledge (local)"],
    recommendedBuildingIds: ["inn", "tavern", "dance_hall"],
    recommendedOrgIds: [],
    description: "A hospitality manager who runs an inn, tavern or social club."
  },
  lieutenant: {
    id: "lieutenant",
    name: "Lieutenant",
    wageGp: 4,
    skills: ["Diplomacy", "Intimidate", "Knowledge (engineering)", "Perception"],
    recommendedBuildingIds: ["barracks", "fort", "garrison"],
    recommendedOrgIds: ["mercenary_company", "brute_squad"],
    description: "A military commander who leads a company, barracks or fort."
  },
  smuggler: {
    id: "smuggler",
    name: "Smuggler",
    wageGp: 3,
    skills: ["Appraise", "Bluff", "Knowledge (local)", "Sleight of Hand"],
    recommendedBuildingIds: ["black_market", "wagon", "caravan"],
    recommendedOrgIds: ["caravan_crew"],
    description: "An illicit merchant who runs a black market or smuggling ring."
  },
  steward: {
    id: "steward",
    name: "Steward",
    wageGp: 2,
    skills: ["Diplomacy", "Knowledge (local)", "Knowledge (nobility)", "Sense Motive"],
    recommendedBuildingIds: ["castle", "mansion", "noble_villa", "palace", "coach"],
    recommendedOrgIds: ["entourage"],
    description: "An estate manager who oversees a noble household or entourage."
  },
  underboss: {
    id: "underboss",
    name: "Underboss",
    wageGp: 2,
    skills: ["Appraise", "Bluff", "Intimidate", "Knowledge (local)"],
    recommendedBuildingIds: [],
    recommendedOrgIds: ["brute_squad", "fight_club", "thieves_guild"],
    description: "An enforcer who manages the muscle of a violent criminal organization."
  }
};

export function getPfManager(id: string): PfManagerDef | undefined {
  return PF_MANAGERS_CATALOG[id];
}

export function getPfTeam(id: string): PfTeamDef | undefined {
  return PF_TEAMS_CATALOG[id];
}

export function getPfOrganization(id: string): PfOrganizationDef | undefined {
  return PF_ORGANIZATIONS_CATALOG[id];
}

export function getPfRoom(id: string): PfRoomDef | undefined {
  return PF_ROOMS_CATALOG[id];
}

export function getPfBuilding(id: string): PfBuildingDef | undefined {
  return PF_BUILDINGS_CATALOG[id];
}
