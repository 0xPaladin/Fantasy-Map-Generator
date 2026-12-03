import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/model/graph/pack-generator", () => ({ Pack: { markChanged: vi.fn() } }));
vi.mock("@/model/economy/accounts", () => ({
  Accounts: { ofState: vi.fn(() => ({ people: 1200, product: 10, wealth: 1, prosperity: 0.6, taxes: 2 })) }
}));
vi.mock("@/model/political/stability", () => ({ Stability: { get: vi.fn(() => ({ stability: 0.7, parts: {} })) } }));
vi.mock("@/model/society/development-generator", () => ({ Development: { getAverages: vi.fn(() => [40, 55]) } }));
vi.mock("@/model/economy/corruption", () => ({
  Corruption: { ofState: vi.fn(() => 20), getStateTendency: vi.fn(() => 20) }
}));
vi.mock("@/model/economy/goods-generator", () => ({
  Goods: {
    get: vi.fn((id: number) =>
      id === 1
        ? { name: "Wood", tags: [] }
        : id === 2
          ? { name: "Iron", tags: ["ore"] }
          : id === 3
            ? { name: "Grain", tags: ["food"] }
            : undefined
    )
  }
}));
vi.mock("@/utils/probability-utils", () => ({ rand: vi.fn() }));

import { KINGDOM_FEATS } from "@/data/kingmaker";
import { rand } from "@/utils/probability-utils";
import { abilityMod, featEligible, Kingdom } from "./kingdom";

/** Deterministic rand(min,max): 90% of the range, so d20 → 19, d100 → 91 */
const randHigh = (min?: number, max?: number): number => {
  if (min === undefined) return 0.9;
  const low = max === undefined ? 0 : min;
  const high = max === undefined ? min : max;
  return Math.floor(0.9 * (high - low + 1)) + low;
};

type Pack = Record<string, unknown>;

function makePack(): Pack {
  return {
    cells: {
      i: [1, 2, 3, 4],
      h: [30, 25, 80, 25],
      biome: [4, 4, 11, 6],
      r: [0, 5, 0, 0],
      f: [0, 0, 0, 0],
      province: [1, 1, 2, 0],
      state: [1, 1, 1, 1],
      good: [0, 1, 2, 0],
      burg: [0, 1, 0, 0],
      c: [[1], [0, 2], [1], []]
    },
    features: [],
    markers: [],
    provinces: [
      { i: 1, name: "Alsdorf", state: 1 },
      { i: 2, name: "Highlands", state: 1 }
    ],
    burgs: [
      { i: 0, name: "Neutral", state: 0, cell: 0, population: 0 },
      { i: 1, name: "Capital", state: 1, cell: 2, population: 1.2 }
    ],
    states: [
      { i: 0, name: "Neutrals", economy: { collected: 0 } },
      {
        i: 1,
        name: "Valoria",
        fullName: "Kingdom of Valoria",
        form: "Monarchy",
        capital: 1,
        color: "#ff0000",
        area: 500,
        cells: 10,
        rural: 5,
        urban: 2,
        alert: 1,
        neighbors: [],
        diplomacy: {},
        provinces: [1, 2],
        economy: { collected: 10 }
      }
    ]
  };
}

describe("kingdom model", () => {
  beforeEach(() => {
    vi.mocked(rand).mockImplementation(randHigh);
    vi.stubGlobal("pack", makePack());
    vi.stubGlobal("options", {
      app: { mode: null },
      map: {
        graph: { sampling: "square" },
        units: {
          distance: { unit: "mi", scale: 3 },
          population: { scale: 1000, urbanization: { rate: 0.2 } },
          area: { unit: "square" },
          height: { unit: "m", exponent: 2 }
        },
        goods: []
      }
    });
  });

  it("Size tracks the state's provinces (one province = one kingdom hex)", () => {
    expect(Kingdom.size(1)).toBe(2);
    const tier = Kingdom.tier(1);
    expect(tier.nation).toBe("Territory");
    expect(tier.die).toBe("1d4");
    expect(tier.dcMod).toBe(0);
    expect(tier.storage).toBe(4);
    expect(Kingdom.controlDc(1)).toBe(14); // level 1 base 14 + no size modifier
    expect(Kingdom.resourceDice(1)).toEqual({ count: 5, die: "1d4" });
  });

  it("suggests a seeded sheet from FMG data", () => {
    const { sheet, hints, provinces, settlements } = Kingdom.suggest(1);
    expect(sheet.government).toBe("feudalism"); // Monarchy → Feudalism
    expect(sheet.charter).toBe("open"); // no Vassal/Suzerain/Ally neighbors
    expect(sheet.heartland).toBe("mountain"); // the capital sits in the mountains province
    expect(provinces).toHaveLength(2);
    expect(provinces[0]).toMatchObject({
      id: "province:1",
      terrain: "plains",
      hasRiver: true,
      claimed: true,
      cleared: true
    });
    expect(provinces[1]).toMatchObject({ id: "province:2", terrain: "mountains" });
    expect(settlements).toHaveLength(1);
    expect(settlements[0]).toMatchObject({
      name: "Capital",
      type: "village",
      people: 240,
      consumption: 1,
      capital: true
    });
    // abilities: 10 + feudalism (stability, culture) + mountain heartland (stability)
    expect(sheet.abilities).toEqual({ culture: 12, economy: 10, loyalty: 10, stability: 14 });
    // hints carry the FMG fractions used to pick free boosts
    expect(hints.economy.fraction).toBeCloseTo(0.6);
    expect(hints.loyalty.fraction).toBeCloseTo(0.7);
    expect(hints.stability.fraction).toBeCloseTo(0.55);
    // ruins seeded from corruption/shanties/prosperity/stability
    expect(sheet.ruins?.corruption.points).toBe(5); // 20% → (20/40)×9
    expect(sheet.ruins?.crime.points).toBe(0);
    expect(sheet.ruins?.decay.points).toBe(4); // 1 − 0.6
    expect(sheet.ruins?.strife.points).toBe(3); // 1 − 0.7
    expect(sheet.unrest).toBe(0);
    // proficiencies: government's 2 + the four invested leaders' picks, ≤ 6 at level 1
    expect(Object.keys(sheet.proficiencies ?? {})).toHaveLength(6);
  });

  it("seeds Work Sites and Farmland from stability and prosperity at founding", () => {
    const cells = pack.cells as unknown as Record<string, number[]>;
    cells.i.push(4);
    cells.h[4] = 30;
    cells.biome[4] = 4;
    cells.r[4] = 0;
    cells.f[4] = 0;
    cells.province[4] = 3;
    cells.state[4] = 1;
    cells.good[4] = 3;
    cells.burg[4] = 0;
    (pack.provinces as unknown as { i: number; name: string; state: number }[]).push({
      i: 3,
      name: "Fields",
      state: 1
    });
    (pack.states[1].provinces as number[]).push(3);

    vi.mocked(rand).mockReturnValue(0.1); // below stability 0.7 and farmland 0.65
    const developed = Kingdom.suggest(1).sheet;
    expect(developed.provinces?.["province:1"].improvements).toContain("workSite:lumber");
    expect(developed.provinces?.["province:2"].improvements).toContain("workSite:ore");
    expect(developed.provinces?.["province:3"].improvements).toContain("farmland");

    vi.mocked(rand).mockReturnValue(0.9); // above both chances
    const wild = Kingdom.suggest(1).sheet;
    expect(wild.provinces?.["province:1"].improvements?.some(improvement => improvement.startsWith("workSite"))).toBe(
      false
    );
    expect(wild.provinces?.["province:3"].improvements).toContain("farmlandCandidate");
  });

  it("creates, stores and removes the sheet on the state", () => {
    expect(Kingdom.has(1)).toBe(false);
    const sheet = Kingdom.create(1, { name: "Valoria" });
    expect(sheet.name).toBe("Valoria");
    expect(sheet.version).toBe(1);
    expect(Kingdom.has(1)).toBe(true);
    expect(pack.states[1].kingdom).toBe(sheet);
    // JSON round-trip preserves the sheet (.map saves stringify pack.states)
    const restored = JSON.parse(JSON.stringify(pack.states[1].kingdom));
    expect(restored.ruins.corruption.threshold).toBe(10);
    Kingdom.remove(1);
    expect(Kingdom.has(1)).toBe(false);
  });

  it("recomputes abilities and keeps the government feat when identity selections change", () => {
    const sheet = Kingdom.create(1, { charter: "conquest" });
    // conquest: +Loyalty, −Culture; feudalism: +Stability +Culture; mountain heartland: +Stability
    expect(sheet.abilities).toEqual({ culture: 10, economy: 10, loyalty: 12, stability: 14 });
    expect(sheet.feats).toEqual(["fortifiedFiefs"]); // charter override keeps the government's feat
    Kingdom.setIdentity(1, { government: "despotism" });
    // despotism: +Stability +Economy; conquest: +Loyalty −Culture; mountain: +Stability
    expect(sheet.abilities).toEqual({ culture: 8, economy: 12, loyalty: 12, stability: 14 });
    expect(sheet.feats).toContain("crushDissent");
    expect(sheet.feats).not.toContain("fortifiedFiefs");
    // proficiencies are user-managed and survive the change
    expect(sheet.proficiencies.trade).toBe("trained");
    Kingdom.remove(1);
  });

  it("computes skill modifiers: ability + proficiency + invested status − ruin + unrest tier", () => {
    const sheet = Kingdom.create(1, {});
    // trade: Economy mod 0 + trained (level 1 + 2 = 3) + treasurer invested (+1) = 4
    expect(Kingdom.skillModifier(sheet, "trade")).toBe(4);
    sheet.ruins.crime.penalty = 2;
    sheet.unrest = 5;
    expect(Kingdom.skillModifier(sheet, "trade")).toBe(4 - 2 - 2);
    Kingdom.remove(1);
  });

  it("sets and unsets skill ranks within the trained cap", () => {
    const sheet = Kingdom.create(1, {});
    expect(Object.keys(sheet.proficiencies)).toHaveLength(6);
    // the cap is 6 at level 1: training a 7th skill is refused
    expect(Kingdom.setSkillRank(sheet, "boating", "trained")).toContain("At most 6");
    expect(sheet.proficiencies.boating).toBeUndefined();
    // untraining frees a slot
    expect(Kingdom.setSkillRank(sheet, "trade", "untrained")).toBeNull();
    expect(sheet.proficiencies.trade).toBeUndefined();
    expect(Kingdom.setSkillRank(sheet, "boating", "trained")).toBeNull();
    expect(sheet.proficiencies.boating).toBe("trained");
    Kingdom.remove(1);
  });

  it("adds and removes feats honouring level, duplicates and prerequisites", () => {
    const sheet = Kingdom.create(1, {});
    expect(Kingdom.addFeat(sheet, "fameAndFortune")).toContain("level 11"); // level gate
    expect(Kingdom.addFeat(sheet, "crushDissent")).toContain("Requires trained in Warfare");
    sheet.level = 3; // let the level gate pass to expose the ability prerequisite
    expect(Kingdom.addFeat(sheet, "inspiringEntertainment")).toContain("Requires Culture 14"); // culture is 12
    expect(Kingdom.addFeat(sheet, "skillTraining")).toBeNull();
    expect(Kingdom.addFeat(sheet, "skillTraining")).toBeNull(); // repeatable
    expect(Kingdom.addFeat(sheet, "fortifiedFiefs")).toContain("is already taken"); // granted by government
    const fortifiedFiefs = KINGDOM_FEATS.find(feat => feat.id === "fortifiedFiefs")!;
    expect(featEligible(sheet, fortifiedFiefs)).toBeNull();
    Kingdom.removeFeat(sheet, "skillTraining");
    expect(sheet.feats.filter(feat => feat === "skillTraining")).toHaveLength(1);
    Kingdom.remove(1);
  });

  it("counts settlement consumption and growth gates", () => {
    expect(Kingdom.consumption(1)).toBe(1);
    expect(Kingdom.settlementType(1500).type).toBe("town");
    expect(Kingdom.settlementType(30000).type).toBe("metropolis");
  });

  it("applies settlement structures to consumption, storage and Upkeep Unrest", () => {
    const sheet = Kingdom.create(1, {});
    const settlement = Kingdom.ensureSettlement(1);
    if (!settlement) throw new Error("expected a settlement");
    settlement.structures.push(
      { id: "s1", structureId: "sewerSystem", grid: 0, lots: [], builtTurn: 1 },
      { id: "s2", structureId: "granary", grid: 0, lots: [0], builtTurn: 1 }
    );
    settlement.grids[0].lots[0] = "s2";

    expect(Kingdom.consumption(1)).toBe(0); // village 1 − Sewer System 1
    expect(Kingdom.storage(1)).toBe(4); // Size tier base
    expect(Kingdom.storage(1, "food")).toBe(5); // Granary +1 Food
    expect(Kingdom.income(1).commodities.food.storage).toBe(5);
    expect(Kingdom.settlementsOf(1)[0].consumption).toBe(0);

    Kingdom.adjustUnrest(1);
    expect(sheet.unrest).toBe(1); // one block with a structure and no Residential lots

    Kingdom.remove(1);
    expect((pack as { burgs: { kingdom?: unknown }[] }).burgs[1].kingdom).toBeUndefined();
  });

  const stock = (sheet: ReturnType<typeof Kingdom.create>): void => {
    sheet.rp = 200;
    for (const commodity of ["food", "lumber", "luxuries", "ore", "stone"] as const) {
      sheet.commodities[commodity] = 10;
    }
  };

  const readySettlement = (level = 1) => {
    const sheet = Kingdom.create(1, {});
    sheet.level = level;
    stock(sheet);
    const settlement = Kingdom.ensureSettlement(1);
    if (!settlement) throw new Error("expected a settlement");
    settlement.grids[0].borders.n = "water";
    return { sheet, settlement };
  };

  const fillBlocks = (
    settlement: NonNullable<ReturnType<typeof Kingdom.ensureSettlement>>,
    blocks: number[],
    lotsEach: number
  ): void => {
    for (const block of blocks) {
      for (let offset = 0; offset < lotsEach; offset += 1) {
        const lot = block * 4 + offset;
        const id = `g${settlement.structures.length + 1}`;
        settlement.structures.push({ id, structureId: "houses", grid: 0, lots: [lot], builtTurn: 1 });
        settlement.grids[0].lots[lot] = id;
      }
    }
  };

  it("builds a structure freely without spending RP or rolling", () => {
    const { sheet, settlement } = readySettlement();
    const rp = sheet.rp;
    const lumber = sheet.commodities.lumber;

    const result = Kingdom.buildStructure(1, "houses");
    if (typeof result === "string") throw new Error(result);
    expect(result).toMatchObject({ built: true, applied: ["Built"] });
    expect(result.check).toBeUndefined();
    expect(sheet.rp).toBe(rp);
    expect(sheet.commodities.lumber).toBe(lumber);
    expect(settlement.structures).toHaveLength(1);
    expect(settlement.structures[0]).toMatchObject({ structureId: "houses", lots: [0], builtTurn: 1 });
    expect(settlement.grids[0].lots[0]).toBe(settlement.structures[0].id);
    expect(sheet.unrest).toBe(0); // no automatic on-build effects
  });

  it("places any structure regardless of level, rank, water border or activity budget", () => {
    const { sheet, settlement } = readySettlement(1);
    sheet.rp = 0;
    settlement.grids[0].borders.n = "land";

    expect(Kingdom.buildStructure(1, "academy", { lots: [0, 1] })).not.toBeTypeOf("string");
    expect(Kingdom.buildStructure(1, "lumberyard", { lots: [4, 5] })).not.toBeTypeOf("string");
    expect(Kingdom.buildStructure(1, "palace", { lots: [8, 9, 10, 11] })).not.toBeTypeOf("string");
    expect(settlement.structures.map(instance => instance.structureId)).toEqual(["academy", "lumberyard", "palace"]);
    expect(sheet.rp).toBe(0);
  });

  it("upgrades a structure in place for free", () => {
    const { sheet, settlement } = readySettlement(4);
    expect(Kingdom.buildStructure(1, "generalStore")).not.toBeTypeOf("string");
    const instance = settlement.structures[0];
    const rpBefore = sheet.rp;

    const result = Kingdom.upgradeStructure(1, instance.id, "marketplace");
    if (typeof result === "string") throw new Error(result);
    expect(result.built).toBe(true);
    expect(instance.structureId).toBe("marketplace");
    expect(instance.lots).toEqual([0, 1]);
    expect(settlement.grids[0].lots[1]).toBe(instance.id);
    expect(sheet.rp).toBe(rpBefore);
  });

  it("repairs a damaged structure for free", () => {
    const { sheet, settlement } = readySettlement();
    expect(Kingdom.buildStructure(1, "houses")).not.toBeTypeOf("string");
    const instance = settlement.structures[0];
    instance.damaged = true;
    const rpBefore = sheet.rp;

    const result = Kingdom.repairStructure(1, instance.id);
    if (typeof result === "string") throw new Error(result);
    expect(result.built).toBe(false);
    expect(instance.damaged).toBe(false);
    expect(sheet.rp).toBe(rpBefore);
  });

  it("places, replaces and clears buildings by lot", () => {
    const { settlement } = readySettlement();

    expect(Kingdom.setStructureAt(1, 0, 0, "academy")).not.toBeTypeOf("string");
    expect(settlement.structures).toHaveLength(1);
    expect(settlement.structures[0].lots).toEqual([0, 1]);

    expect(Kingdom.setStructureAt(1, 0, 0, "houses")).not.toBeTypeOf("string");
    expect(settlement.structures).toHaveLength(1);
    expect(settlement.structures[0].structureId).toBe("houses");
    expect(settlement.grids[0].lots[1]).toBeNull();

    expect(Kingdom.setStructureAt(1, 0, 0, null)).not.toBeTypeOf("string");
    expect(settlement.structures).toHaveLength(0);
    expect(settlement.grids[0].lots[0]).toBeNull();
  });

  it("moves border infrastructure to another side", () => {
    const { settlement } = readySettlement();
    expect(Kingdom.buildStructure(1, "bridge", { border: "n" })).not.toBeTypeOf("string");
    const bridge = settlement.structures[0];
    expect(settlement.grids[0].bridges.n).toBe(true);

    expect(Kingdom.setStructureBorder(1, bridge.id, "e")).toBeNull();
    expect(bridge.border).toBe("e");
    expect(settlement.grids[0].bridges.e).toBe(true);
    expect(settlement.grids[0].bridges.n).toBeUndefined();
  });

  it("links a structure to a burg downtime building and keeps the link through an upgrade", () => {
    const { settlement } = readySettlement(4);
    expect(Kingdom.buildStructure(1, "generalStore")).not.toBeTypeOf("string");
    (pack as { burgs: { downtime?: unknown }[] }).burgs[1].downtime = {
      organizations: [],
      buildings: [{ id: "b1", name: "The Old Shop", templateId: "shop", rooms: [] }]
    };
    const instance = settlement.structures[0];

    expect(Kingdom.linkStructureToDowntimeBuilding(1, instance.id, "b1")).toBeNull();
    expect(instance.downtimeBuildingId).toBe("b1");
    expect(Kingdom.structuresLinkedToDowntimeBuilding(1, "b1")).toEqual([instance]);

    expect(Kingdom.upgradeStructure(1, instance.id, "marketplace")).not.toBeTypeOf("string");
    expect(instance.downtimeBuildingId).toBe("b1");

    expect(Kingdom.linkStructureToDowntimeBuilding(1, instance.id, null)).toBeNull();
    expect(instance.downtimeBuildingId).toBeUndefined();
  });

  it("rejects links to unknown structures and burg buildings", () => {
    const { settlement } = readySettlement();
    expect(Kingdom.buildStructure(1, "houses")).not.toBeTypeOf("string");
    const instance = settlement.structures[0];

    expect(Kingdom.linkStructureToDowntimeBuilding(1, "missing", "b1")).toBe("Unknown structure");
    expect(Kingdom.linkStructureToDowntimeBuilding(1, instance.id, "missing")).toBe("Unknown burg building");
    expect(instance.downtimeBuildingId).toBeUndefined();
  });

  it("clears links when a burg downtime building leaves", () => {
    const { settlement } = readySettlement();
    expect(Kingdom.buildStructure(1, "houses")).not.toBeTypeOf("string");
    const instance = settlement.structures[0];
    instance.downtimeBuildingId = "b1";

    Kingdom.clearDowntimeLinks(1, "b1");
    expect(instance.downtimeBuildingId).toBeUndefined();
  });

  it("builds and demolishes infrastructure without occupying lots", () => {
    const { settlement } = readySettlement(7);
    const sheet = Kingdom.get(1)!;
    sheet.proficiencies.engineering = "expert";
    vi.mocked(rand).mockReturnValue(19);

    const built = Kingdom.buildStructure(1, "sewerSystem");
    if (typeof built === "string") throw new Error(built);
    expect(settlement.structures[0].lots).toEqual([]);
    expect(settlement.grids[0].infrastructure.sewerSystem).toBe(true);
    expect(Kingdom.consumption(1)).toBe(0);

    Kingdom.endTurn(1);
    const demolished = Kingdom.demolishStructure(1, settlement.structures[0].id);
    if (typeof demolished === "string") throw new Error(demolished);
    expect(settlement.structures).toHaveLength(0);
    expect(settlement.grids[0].infrastructure.sewerSystem).toBeUndefined();
    expect(Kingdom.consumption(1)).toBe(1);
  });

  it("grows settlements through town, city and metropolis, awarding milestone XP", () => {
    const { sheet, settlement } = readySettlement(15);
    sheet.xp = 970;
    fillBlocks(settlement, [0], 4);

    const toTown = Kingdom.growSettlement(1);
    if (typeof toTown === "string") throw new Error(toTown);
    expect(toTown).toMatchObject({
      from: "village",
      to: "town",
      xp: 60,
      milestone: "firstTown",
      leveledTo: 16
    });
    expect(sheet.level).toBe(16);
    expect(sheet.xp).toBe(30);

    fillBlocks(settlement, [1, 2, 3], 2);
    const toCity = Kingdom.growSettlement(1);
    if (typeof toCity === "string") throw new Error(toCity);
    expect(toCity).toMatchObject({ from: "town", to: "city", xp: 80, milestone: "firstCity" });
    expect(sheet.xp).toBe(110);

    fillBlocks(settlement, [4, 5, 6, 7, 8], 2);
    const toMetropolis = Kingdom.growSettlement(1);
    if (typeof toMetropolis === "string") throw new Error(toMetropolis);
    expect(toMetropolis).toMatchObject({
      from: "city",
      to: "metropolis",
      xp: 120,
      milestone: "firstMetropolis"
    });
    expect(settlement.type).toBe("metropolis");
    expect(settlement.grids).toHaveLength(2);
    expect(sheet.xp).toBe(230);
  });

  it("awards first-growth XP only once per kingdom", () => {
    const { sheet, settlement } = readySettlement(3);
    fillBlocks(settlement, [0], 4);
    const first = Kingdom.growSettlement(1);
    if (typeof first === "string") throw new Error(first);
    const xpAfterFirst = sheet.xp;

    const burgs = (pack as { burgs: { i: number; name: string; state: number; cell: number; population: number }[] })
      .burgs;
    burgs.push({ i: 2, name: "Second", state: 1, cell: 0, population: 0.1 });
    const second = Kingdom.ensureSettlement(2);
    if (!second) throw new Error("expected a second settlement");
    fillBlocks(second, [0], 4);

    const result = Kingdom.growSettlement(2);
    if (typeof result === "string") throw new Error(result);
    expect(result).toMatchObject({ from: "village", to: "town", xp: 0 });
    expect(result.milestone).toBeUndefined();
    expect(sheet.xp).toBe(xpAfterFirst);
  });

  it("grows a settlement freely, withholding milestone XP until the checklist is met", () => {
    const { sheet, settlement } = readySettlement(3);
    fillBlocks(settlement, [0], 3);

    const early = Kingdom.growSettlement(1);
    if (typeof early === "string") throw new Error(early);
    expect(early).toMatchObject({ from: "village", to: "town", xp: 0 });
    expect(settlement.type).toBe("town");
    expect(sheet.xp).toBe(0);
  });

  it("applies settlement item bonuses with influence, stacking caps and damage", () => {
    const { settlement } = readySettlement(5);
    settlement.type = "city"; // Max Item Bonus +2
    settlement.structures.push(
      { id: "t1", structureId: "tavernPopular", grid: 0, lots: [], builtTurn: 1 },
      { id: "t2", structureId: "tavernPopular", grid: 0, lots: [], builtTurn: 1 }
    );

    // the capital's structures apply kingdom-wide
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:1")).toBe(2);

    settlement.structures.push({ id: "t3", structureId: "tavernPopular", grid: 0, lots: [], builtTurn: 1 });
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:2")).toBe(2); // capped

    settlement.structures[0].damaged = true;
    settlement.structures[1].damaged = true;
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:2")).toBe(1);
  });

  it("adds settlement item bonuses to activity checks", () => {
    const sheet = Kingdom.create(1, {});
    const settlement = Kingdom.ensureSettlement(1)!;
    settlement.type = "city";
    settlement.structures.push({ id: "t1", structureId: "tavernPopular", grid: 0, lots: [], builtTurn: 1 });
    vi.mocked(rand).mockReturnValue(10);

    const result = Kingdom.attemptActivity(1, "hireAdventurers", { skill: "exploration" });
    if (typeof result === "string") throw new Error(result);
    expect(result.check.total).toBe(10 + Kingdom.skillModifier(sheet, "exploration") + 1);
  });

  it("limits non-capital item bonuses to the settlement influence", () => {
    const { settlement } = readySettlement(5);
    (pack as { states: { capital?: number }[] }).states[1].capital = 0;
    settlement.type = "town"; // influence 1 hex
    settlement.structures.push({ id: "t1", structureId: "tavernPopular", grid: 0, lots: [], builtTurn: 1 });

    // burg 1 is in province 2; province 1 is adjacent in the fixture
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:2")).toBe(1);
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:1")).toBe(1);

    settlement.type = "village"; // influence 0: its own province only
    expect(Kingdom.itemBonusFor(1, "hireAdventurers", "exploration", "province:1")).toBe(0);
  });

  it("round-trips the kingdom sheet and settlement through JSON", () => {
    Kingdom.create(1, {});
    Kingdom.ensureSettlement(1);

    const state = (pack as { states: { kingdom?: { name: string; provinces: Record<string, unknown> } }[] }).states[1];
    const loadedState = JSON.parse(JSON.stringify(state)) as typeof state;
    expect(loadedState.kingdom?.name).toBe("Valoria");
    expect(loadedState.kingdom?.provinces["province:1"]).toBeTruthy();

    const burg = (pack as { burgs: { kingdom?: { type: string } }[] }).burgs[1];
    const loadedBurg = JSON.parse(JSON.stringify(burg)) as typeof burg;
    expect(loadedBurg.kingdom?.type).toBe("village");
  });

  it("demolishes structures and clears Rubble for free", () => {
    const { settlement } = readySettlement();
    expect(Kingdom.buildStructure(1, "academy", { lots: [0, 1] })).not.toBeTypeOf("string");
    const academy = settlement.structures[0];
    const result = Kingdom.demolishStructure(1, academy.id);
    if (typeof result === "string") throw new Error(result);
    expect(settlement.structures).toHaveLength(0);
    expect(settlement.grids[0].lots[0]).toBeNull();
    expect(settlement.grids[0].lots[1]).toBeNull();

    expect(Kingdom.buildStructure(1, "granary", { lots: [2] })).not.toBeTypeOf("string");
    expect(Kingdom.demolishLot(1, 2)).not.toBeTypeOf("string");
    expect(settlement.grids[0].lots[2]).toBeNull();

    settlement.grids[0].lots[3] = "rubble";
    const cleared = Kingdom.demolishLot(1, 3);
    if (typeof cleared === "string") throw new Error(cleared);
    expect(cleared.applied).toContain("Rubble cleared");
    expect(settlement.grids[0].lots[3]).toBeNull();
  });

  it("ability modifiers follow the standard scale", () => {
    expect(abilityMod(8)).toBe(-1);
    expect(abilityMod(10)).toBe(0);
    expect(abilityMod(14)).toBe(+2);
    expect(abilityMod(18)).toBe(+4);
  });

  it("syncFromMap refreshes territory and relations without touching user values", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 12;
    sheet.unrest = 4;
    Kingdom.syncFromMap(1);
    expect(sheet.rp).toBe(12);
    expect(sheet.unrest).toBe(4);
    expect(Object.keys(sheet.provinces)).toHaveLength(2);
    Kingdom.remove(1);
  });

  it("resolves skill checks with degrees and natural 20/1 shifts", () => {
    const sheet = Kingdom.create(1, {});
    vi.mocked(rand).mockReturnValue(19);
    expect(Kingdom.check(1, "trade", 13)).toMatchObject({ natural: 19, total: 23, degree: "cs" });
    expect(sheet.famePoints).toBe(1); // a critical success grants Fame
    expect(Kingdom.check(1, "trade", 14).degree).toBe("s");
    expect(Kingdom.check(1, "trade", 30).degree).toBe("f");
    expect(Kingdom.check(1, "trade", 40).degree).toBe("cf");
    vi.mocked(rand).mockReturnValue(20);
    expect(Kingdom.check(1, "trade", 24).degree).toBe("cs"); // natural 20 improves a success
    vi.mocked(rand).mockReturnValue(1);
    expect(Kingdom.check(1, "trade", 4).degree).toBe("f"); // natural 1 worsens a success
  });

  it("rolls Resource Dice into RP and gathers Work Sites", () => {
    const sheet = Kingdom.create(1, {});
    sheet.provinces["province:1"].improvements.push("workSite:lumber");
    expect(Kingdom.rollResourceCollection(1)).toBeNull();
    expect(sheet.rp).toBe(20); // 5×d4 with the deterministic 4s
    expect(sheet.commodities.lumber).toBe(2); // Resource province doubles the site
    expect(Kingdom.rollResourceCollection(1)).toContain("already");
  });

  it("applies the RP debt rule by draining and adding the lowest Ruin", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 3;
    Kingdom.spendRp(1, 10);
    expect(sheet.rp).toBe(0);
    expect(sheet.ruins.crime.points).toBe(1); // Crime starts at 0
  });

  it("pays Consumption with Food or RP", () => {
    const sheet = Kingdom.create(1, {});
    sheet.commodities.food = 3;
    expect(Kingdom.payConsumption(1, "food")).toBeNull();
    expect(sheet.commodities.food).toBe(2); // one village consumes 1
    expect(Kingdom.payConsumption(1, "rp")).toContain("already");

    Kingdom.remove(1);
    const second = Kingdom.create(1, {});
    second.rp = 10;
    expect(Kingdom.payConsumption(1, "rp")).toBeNull();
    expect(second.rp).toBe(5); // 5 RP per unpaid point
  });

  it("attempts activities freely and applies their effects", () => {
    const sheet = Kingdom.create(1, {});
    vi.mocked(rand).mockReturnValue(19);
    const result = Kingdom.attemptActivity(1, "harvestCrops");
    expect(typeof result).toBe("object");
    if (typeof result === "string") throw new Error(result);
    expect(result.check.degree).toBe("s");
    expect(sheet.commodities.food).toBe(1);
    expect(Kingdom.activityCounts(1).region).toBe(1);
  });

  it("applies region improvements to the sheet province", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 50;
    vi.mocked(rand).mockReturnValue(19);
    const result = Kingdom.attemptActivity(1, "establishWorkSite", { provinceId: "province:1", commodity: "lumber" });
    expect(typeof result).toBe("object");
    expect(sheet.provinces["province:1"].improvements).toContain("workSite:lumber");
    expect(sheet.rp).toBe(50); // GM activities do not spend RP
  });

  it("advances the manual turn phases and applies event XP", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 50;
    expect(Kingdom.advancePhase(1)).toBe("commerce");
    expect(Kingdom.advancePhase(1)).toBe("activity");
    expect(Kingdom.advancePhase(1)).toBe("event");
    expect(Kingdom.rollEventPhase(1)).toBeNull();
    expect(sheet.turnFlags.eventOccurred).toBe("undeadUprising"); // d% 91
    const xp = Kingdom.applyTurnXp(1);
    if (typeof xp === "string") throw new Error(xp);
    expect(xp.gained).toBe(80); // 30 event + 50 RP
    expect(sheet.xp).toBe(80);
    expect(Kingdom.advancePhase(1)).toBe("upkeep"); // ending the Event phase starts a new turn
    expect(sheet.turn).toBe(2);
    expect(sheet.phase).toBe("upkeep");
    expect(sheet.turnFlags.upkeepResources).toBeUndefined();
  });

  it("levels up when XP crosses 1000", () => {
    const sheet = Kingdom.create(1, {});
    sheet.xp = 950;
    sheet.rp = 120;
    const xp = Kingdom.applyTurnXp(1);
    if (typeof xp === "string") throw new Error(xp);
    expect(xp.leveledTo).toBe(2);
    expect(sheet.level).toBe(2);
    expect(sheet.xp).toBe(70); // 950 + 120 − 1000
  });

  it("resolves events by roll, forced pass or forced fail", () => {
    const sheet = Kingdom.create(1, {});
    expect(Kingdom.eventDc(1, "banditActivity")).toBe(Kingdom.controlDc(1) + 1);
    vi.mocked(rand).mockReturnValue(19);
    expect(Kingdom.triggerEvent(1, "discovery")).toBeNull();
    const resolution = Kingdom.resolveEvent(1, "discovery");
    if (typeof resolution === "string") throw new Error(resolution);
    expect(resolution.check.degree).toBe("s");
    expect(resolution.mode).toBe("random");
    expect(sheet.bonusDice).toBe(3); // Discovery success: +3 Resource Dice

    const passed = Kingdom.resolveEvent(1, "discovery", "pass");
    if (typeof passed === "string") throw new Error(passed);
    expect(passed.mode).toBe("pass");
    expect(passed.check.degree).toBe("s");
    expect(sheet.bonusDice).toBe(6); // the success effect applies again

    const failed = Kingdom.resolveEvent(1, "discovery", "fail");
    if (typeof failed === "string") throw new Error(failed);
    expect(failed.mode).toBe("fail");
    expect(failed.check.degree).toBe("f");
  });

  it("lets the GM add and remove province improvements freely", () => {
    const sheet = Kingdom.create(1, {});
    const rp = sheet.rp;
    expect(Kingdom.addProvinceImprovement(1, "province:1", "farmland")).toBeNull();
    expect(Kingdom.addProvinceImprovement(1, "province:1", "workSite:lumber")).toBeNull();
    expect(Kingdom.addProvinceImprovement(1, "province:1", "roads")).toBeNull();
    expect(sheet.provinces["province:1"].improvements).toEqual(
      expect.arrayContaining(["farmland", "workSite:lumber", "roads"])
    );
    expect(sheet.rp).toBe(rp);

    expect(Kingdom.removeProvinceImprovement(1, "province:1", "roads")).toBeNull();
    expect(sheet.provinces["province:1"].improvements).not.toContain("roads");
    expect(Kingdom.addProvinceImprovement(1, "province:1", "unknown")).toContain("Unknown improvement");
  });

  it("projects the next turn without changing the sheet", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 10;
    const projection = Kingdom.turnProjection(1);
    expect(projection.rp.current).toBe(10);
    expect(projection.rp.expected).toBe(Kingdom.income(1).rp.expected);
    expect(projection.rp.projected).toBe(10 + projection.rp.expected);
    expect(projection.consumption.total).toBe(1);
    expect(projection.activities.civicLimit).toBe(1);
    expect(projection.event.dc).toBe(16);
    expect(projection.xp.event).toBe(30);
    expect(sheet.rp).toBe(10);
    expect(sheet.turn).toBe(1);
  });

  it("tracks continuous events until a critical success", () => {
    const sheet = Kingdom.create(1, {});
    vi.mocked(rand).mockReturnValue(5); // failure → stays active
    Kingdom.triggerEvent(1, "banditActivity");
    const first = Kingdom.resolveEvent(1, "banditActivity");
    if (typeof first === "string") throw new Error(first);
    expect(first.check.degree).toBe("f");
    expect(first.continuous).toBe(true);
    expect(sheet.activeEvents.some(active => active.id === "banditActivity")).toBe(true);

    sheet.turnFlags = {}; // next turn
    vi.mocked(rand).mockReturnValue(19); // critical success → ends
    const second = Kingdom.resolveEvent(1, "banditActivity");
    if (typeof second === "string") throw new Error(second);
    expect(second.check.degree).toBe("cs");
    expect(sheet.activeEvents.some(active => active.id === "banditActivity")).toBe(false);
  });

  it("projects per-turn income from provinces and Farmland", () => {
    const sheet = Kingdom.create(1, {});
    const income = Kingdom.income(1);
    // resource dice: 5×d4 expected 12.5; storage 4 (Territory tier)
    expect(income.rp).toEqual({ count: 5, die: "1d4", expected: 12.5 });
    // province 1 has Wood (Resource → Lumber 2), province 2 has Iron (Resource → Ore 2)
    expect(income.commodities.lumber).toEqual({ perTurn: 0, potential: 2, storage: 4 });
    expect(income.commodities.ore).toEqual({ perTurn: 0, potential: 2, storage: 4 });
    expect(income.consumption).toBe(1);
    // Work Sites produce once improvements are recorded; Farmland offsets Consumption
    sheet.provinces["province:1"].improvements.push("workSite", "farmland");
    const worked = Kingdom.income(1);
    expect(worked.commodities.lumber.perTurn).toBe(2); // a Resource hex doubles the Work Site
    expect(worked.foodOffset).toBe(1);
    Kingdom.remove(1);
  });

  it("scales the farmland offset with the settlements a province feeds", () => {
    const sheet = Kingdom.create(1, {});
    sheet.provinces["province:2"].improvements.push("farmland");
    expect(Kingdom.income(1).foodOffset).toBe(1); // the capital alone
    // a second village in the same province doubles the farmland's food
    (pack.burgs as unknown as { i: number; name: string; state: number; cell: number; population: number }[]).push({
      i: 2,
      name: "Hamlet",
      state: 1,
      cell: 2,
      population: 1.2
    });
    expect(Kingdom.income(1).foodOffset).toBe(2);
    expect(Kingdom.consumption(1)).toBe(2);
    Kingdom.remove(1);
  });

  it("edits the treasury, unrest, ruins and fame with clamping", () => {
    const sheet = Kingdom.create(1, {});
    Kingdom.setRp(1, 17);
    expect(sheet.rp).toBe(17);
    Kingdom.setRp(1, -5);
    expect(sheet.rp).toBe(0);
    Kingdom.setCommodity(1, "food", 99);
    expect(sheet.commodities.food).toBe(99); // GM may exceed the displayed storage
    Kingdom.setCommodity(1, "ore", 3);
    expect(sheet.commodities.ore).toBe(3);
    Kingdom.setUnrest(1, 7);
    expect(sheet.unrest).toBe(7);
    Kingdom.setRuin(1, "crime", { points: 3, penalty: 1 });
    expect(sheet.ruins.crime).toMatchObject({ points: 3, penalty: 1 });
    Kingdom.setFame(1, 9);
    expect(sheet.famePoints).toBe(3);
    Kingdom.remove(1);
  });
});
