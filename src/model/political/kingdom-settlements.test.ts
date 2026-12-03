import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/model/graph/pack-generator", () => ({ Pack: { markChanged: vi.fn() } }));
vi.mock("@/model/economy/accounts", () => ({ Accounts: { ofState: vi.fn(() => null) } }));
vi.mock("@/model/political/stability", () => ({ Stability: { get: vi.fn(() => null) } }));
vi.mock("@/model/society/development-generator", () => ({ Development: { getAverages: vi.fn(() => []) } }));
vi.mock("@/model/economy/corruption", () => ({ Corruption: { ofState: vi.fn(() => 0) } }));
vi.mock("@/model/economy/goods-generator", () => ({ Goods: { get: vi.fn(() => undefined) } }));

import { Pack } from "@/model/graph/pack-generator";
import type { Burg } from "@/model/political/burgs-generator";
import type { KingdomSettlement } from "@/types/kingdom";
import {
  blockLots,
  blockOfLot,
  blockOfLots,
  blocksUsed,
  buildableBlocks,
  createGrid,
  createSettlement,
  ensureSettlement,
  filledLots,
  findFreeLots,
  isBlockBuildable,
  isOvercrowded,
  makeRubble,
  maxBlocks,
  rankAtLeast,
  residentialLots,
  settlementCapacity,
  settlementConsumption,
  settlementGrowth,
  settlementHasWaterBorder,
  settlementInfluence,
  settlementIsIsland,
  settlementLevel,
  settlementMaxItemBonus,
  settlementPeople,
  settlementType,
  structureAt
} from "./kingdom-settlements";

type PackFixture = Record<string, unknown>;

function makePack(): PackFixture {
  return {
    cells: {
      i: [1, 2, 3],
      h: [30, 25, 30],
      biome: [4, 4, 4],
      r: [0, 5, 0],
      f: [0, 0, 0],
      province: [1, 1, 0],
      state: [1, 1, 1],
      good: [0, 0, 0],
      burg: [0, 1, 0]
    },
    features: [],
    markers: [],
    provinces: [{ i: 1, name: "Riverside", state: 1 }],
    burgs: [
      { i: 0, name: "Neutral", state: 0, cell: 0, population: 0 },
      { i: 1, name: "Riverside", state: 1, cell: 1, population: 1.2 }
    ],
    states: [
      { i: 0, name: "Neutrals", economy: { collected: 0 } },
      {
        i: 1,
        name: "Valoria",
        form: "Monarchy",
        capital: 1,
        provinces: [1],
        neighbors: [],
        diplomacy: {},
        economy: { collected: 10 }
      }
    ]
  };
}

function place(settlement: KingdomSettlement, structureId: string, lots: number[], grid = 0): void {
  const instance = { id: `s${settlement.structures.length + 1}`, structureId, grid, lots, builtTurn: 1 };
  settlement.structures.push(instance);
  for (const lot of lots) settlement.grids[grid].lots[lot] = instance.id;
}

describe("kingdom settlements", () => {
  beforeEach(() => {
    vi.mocked(Pack.markChanged).mockClear();
    vi.stubGlobal("pack", makePack());
    vi.stubGlobal("options", {
      map: {
        units: {
          population: { scale: 1000, urbanization: { rate: 0.2 } }
        }
      }
    });
  });

  it("maps lots to blocks in block-major order", () => {
    expect(blockOfLot(0)).toBe(0);
    expect(blockOfLot(3)).toBe(0);
    expect(blockOfLot(4)).toBe(1);
    expect(blockOfLot(35)).toBe(8);
    expect(blockLots(2)).toEqual([8, 9, 10, 11]);
  });

  it("limits buildable blocks by settlement type", () => {
    expect(maxBlocks("village")).toBe(1);
    expect(buildableBlocks("village")).toEqual([0]);
    expect(buildableBlocks("town")).toEqual([0, 1, 2, 3]);
    expect(buildableBlocks("city")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(isBlockBuildable("city", 8)).toBe(true);
    expect(isBlockBuildable("metropolis", 8, 0)).toBe(true);
    expect(isBlockBuildable("metropolis", 0, 1)).toBe(true);
    expect(isBlockBuildable("metropolis", 9)).toBe(false);
    expect(isBlockBuildable("village", 1)).toBe(false);
  });

  it("creates an empty 3×3 grid with land borders", () => {
    const grid = createGrid();
    expect(grid.lots).toHaveLength(36);
    expect(grid.lots.every(lot => lot === null)).toBe(true);
    expect(grid.borders).toEqual({ n: "land", e: "land", s: "land", w: "land" });

    const settlement = createSettlement("village");
    expect(settlement.type).toBe("village");
    expect(settlement.grids).toHaveLength(1);
    expect(settlement.structures).toEqual([]);
  });

  it("lazily creates a settlement with a water border on a river province", () => {
    const burg = (pack as unknown as PackFixture & { burgs: { kingdom?: KingdomSettlement }[] }).burgs[1];
    const settlement = ensureSettlement(1);
    if (!settlement) throw new Error("expected a settlement");
    expect(burg.kingdom).toBe(settlement);
    expect(settlement.type).toBe("village");
    expect(settlement.grids[0].borders.n).toBe("water");
    expect(settlement.grids[0].borders.s).toBe("land");
    expect(Pack.markChanged).toHaveBeenCalledTimes(1);

    expect(ensureSettlement(1)).toBe(settlement);
    expect(Pack.markChanged).toHaveBeenCalledTimes(1);
    expect(ensureSettlement(0)).toBeNull();
  });

  it("derives population, type and stored growth", () => {
    const burg = (pack as unknown as PackFixture & { burgs: { population?: number; kingdom?: KingdomSettlement }[] })
      .burgs[1];
    expect(settlementPeople(burg)).toBe(240);
    expect(settlementType(burg as unknown as Burg)).toBe("village");
    burg.kingdom = createSettlement("town");
    expect(settlementType(burg as unknown as Burg)).toBe("town");
  });

  it("derives filled lots, settlement level and Overcrowding", () => {
    const settlement = createSettlement("village");
    place(settlement, "houses", [0, 1]);
    expect(filledLots(settlement)).toBe(2);
    expect(blocksUsed(settlement)).toBe(1);
    expect(residentialLots(settlement)).toBe(2);
    expect(isOvercrowded(settlement)).toBe(false);

    place(settlement, "granary", [2, 3]);
    expect(settlementLevel(settlement)).toBe(1);
    expect(structureAt(settlement, 3)?.structureId).toBe("granary");
    expect(structureAt(settlement, 4)).toBeUndefined();

    const bare = createSettlement("village");
    place(bare, "granary", [0]);
    expect(blocksUsed(bare)).toBe(1);
    expect(residentialLots(bare)).toBe(0);
    expect(isOvercrowded(bare)).toBe(true);
  });

  it("derives settlement consumption, capacity and item bonus cap", () => {
    const settlement = createSettlement("city", { n: "water" });
    expect(settlementConsumption(settlement)).toBe(4);
    place(settlement, "sewerSystem", []);
    place(settlement, "mill", [0]);
    expect(settlementConsumption(settlement)).toBe(2); // 4 − sewer − mill (water border)

    const dry = createSettlement("city");
    place(dry, "mill", [0]);
    expect(settlementConsumption(dry)).toBe(4); // no water border: the Mill does not help

    const stores = createSettlement("village");
    place(stores, "granary", [0]);
    place(stores, "foundry", [1, 2]);
    expect(settlementCapacity(stores, "food")).toBe(1);
    expect(settlementCapacity(stores, "ore")).toBe(1);
    expect(settlementCapacity(stores, "stone")).toBe(0);
    expect(settlementMaxItemBonus(settlement)).toBe(2);

    // damaged structures no longer provide their effects
    stores.structures[0].damaged = true;
    expect(settlementCapacity(stores, "food")).toBe(0);
    const damagedHouses = createSettlement("village");
    place(damagedHouses, "houses", [0]);
    damagedHouses.structures[0].damaged = true;
    expect(residentialLots(damagedHouses)).toBe(0);
  });

  it("checks construction ranks and fills empty lots with Rubble", () => {
    expect(rankAtLeast(undefined, "untrained")).toBe(true);
    expect(rankAtLeast("trained", "expert")).toBe(false);
    expect(rankAtLeast("expert", "trained")).toBe(true);

    const settlement = createSettlement("village");
    expect(findFreeLots(settlement, "village", 2)).toEqual([0, 1]);
    expect(blockOfLots([0, 1])).toBe(0);
    expect(blockOfLots([0, 4])).toBeNull();

    makeRubble(settlement, 0, [0]);
    expect(settlement.grids[0].lots[0]).toBe("rubble");
  });

  it("reports growth requirements by settlement type", () => {
    const village = createSettlement("village");
    expect(settlementGrowth(village, 1)).toMatchObject({ to: "town", canGrow: false });
    place(village, "houses", [0, 1, 2, 3]);
    expect(settlementGrowth(village, 2).reason).toContain("kingdom level 3");
    expect(settlementGrowth(village, 3).canGrow).toBe(true);

    const town = createSettlement("town");
    for (let block = 0; block < 4; block += 1) {
      place(town, "houses", [block * 4, block * 4 + 1]);
    }
    expect(settlementGrowth(town, 8).canGrow).toBe(false);
    expect(settlementGrowth(town, 9)).toMatchObject({ to: "city", canGrow: true });

    const city = createSettlement("city");
    for (let block = 0; block < 9; block += 1) {
      place(city, "houses", [block * 4, block * 4 + 1]);
    }
    expect(settlementGrowth(city, 14).canGrow).toBe(false);
    expect(settlementGrowth(city, 15)).toMatchObject({ to: "metropolis", canGrow: true });

    const metropolis = createSettlement("metropolis");
    expect(settlementGrowth(metropolis, 20)).toMatchObject({ to: null, canGrow: false });
  });

  it("blocks growth while the settlement is Overcrowded", () => {
    const settlement = createSettlement("village");
    place(settlement, "granary", [0, 1, 2, 3]);
    const growth = settlementGrowth(settlement, 20);
    expect(growth.overcrowded).toBe(true);
    expect(growth.canGrow).toBe(false);
    expect(growth.reason).toContain("Overcrowded");
  });

  it("round-trips the settlement through JSON", () => {
    const settlement = createSettlement("village", { n: "water" });
    place(settlement, "houses", [0]);
    settlement.pendingBuilds = [{ action: "build", structureId: "granary", grid: 0, lots: [1], skill: "industry" }];
    const loaded = JSON.parse(JSON.stringify(settlement)) as KingdomSettlement;
    expect(loaded).toEqual(settlement);
  });

  it("gives island settlements no influence until bridged", () => {
    const village = createSettlement("village");
    expect(settlementInfluence(village)).toBe(0);
    expect(settlementMaxItemBonus(village)).toBe(1);

    const islandTown = createSettlement("town", { n: "water", e: "water", s: "water", w: "water" });
    expect(settlementHasWaterBorder(islandTown)).toBe(true);
    expect(settlementIsIsland(islandTown)).toBe(true);
    expect(settlementInfluence(islandTown)).toBe(0);

    islandTown.grids[0].bridges.n = true;
    expect(settlementIsIsland(islandTown)).toBe(false);
    expect(settlementInfluence(islandTown)).toBe(1);
  });
});
