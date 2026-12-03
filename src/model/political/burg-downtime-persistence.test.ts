import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Routes } from "@/model/economy/routes-generator";
import { Development } from "@/model/society/development-generator";
import { Population } from "@/model/society/population-generator";
import type { BurgDowntimeState } from "@/types/pathfinder-downtime";
import type { Burg } from "./burgs-generator";
import { Burgs } from "./burgs-generator";

const DOWNTIME: BurgDowntimeState = {
  organizations: [
    {
      id: "org1",
      name: "Dockside Cutpurses",
      templateId: "thieves_guild",
      teams: [{ id: "t1", teamId: "cutpurses", targetCapital: "gp" }],
      buildingIds: ["b1"],
      syncToEconomy: true
    }
  ],
  buildings: [
    {
      id: "b1",
      name: "The Rusty Anchor",
      templateId: "tavern",
      rooms: [{ id: "r1", roomId: "bar", targetCapital: "gp", furnished: true }]
    }
  ],
  capital: { gp: 12, goods: 2, influence: 1, labor: 3, magic: 0 }
};

describe("Pathfinder downtime save record", () => {
  it("round-trips the whole downtime state through the Burgs record", () => {
    const burgs: Burg[] = [
      0 as unknown as Burg,
      {
        i: 1,
        cell: 1,
        x: 0,
        y: 0,
        downtime: structuredClone(DOWNTIME),
        adjustments: [{ name: "Rents", value: 12 }],
        simAdjustments: [{ name: "Downtime: Dockside Cutpurses", value: 3.1 }]
      },
      { i: 2, cell: 2, x: 10, y: 0, name: "No downtime" }
    ];

    const loaded = JSON.parse(JSON.stringify(burgs)) as Burg[];
    expect(loaded[1].downtime).toEqual(DOWNTIME);
    expect(loaded[1].adjustments).toEqual([{ name: "Rents", value: 12 }]);
    expect(loaded[1].simAdjustments).toEqual([{ name: "Downtime: Dockside Cutpurses", value: 3.1 }]);
    expect(loaded[2].downtime).toBeUndefined();
  });
});

describe("Pathfinder downtime regeneration", () => {
  let originalLimit: number;
  let locked: Burg;

  beforeEach(() => {
    originalLimit = options.generation.burgs.limit;
    options.generation.burgs.limit = 1;
    locked = { i: 1, cell: 1, x: 0, y: 0, lock: true, downtime: structuredClone(DOWNTIME) };
    const unlocked = { i: 2, cell: 2, x: 10, y: 0, downtime: structuredClone(DOWNTIME) };

    globalThis.pack = {
      burgs: [0 as unknown as Burg, locked, unlocked],
      cells: {
        i: [0, 1, 2],
        pop: [0, 0, 0],
        s: [0, 0, 0],
        culture: [0, 1, 1],
        burg: new Uint16Array(3)
      },
      states: [{ i: 0 }],
      provinces: [],
      markets: []
    } as unknown as typeof pack;
    globalThis.grid = {
      points: [
        [0, 0],
        [0, 0],
        [0, 0]
      ]
    } as unknown as typeof grid;

    vi.spyOn(Population, "rankCells").mockImplementation(() => {});
    vi.spyOn(Development, "settle").mockImplementation(() => {});
    vi.spyOn(Development, "vacate").mockImplementation(() => {});
    vi.spyOn(Routes, "regenerate").mockImplementation(() => {});
    vi.spyOn(Burgs, "assignPorts").mockImplementation(() => {});
    vi.spyOn(Burgs, "specify").mockImplementation(() => {});
    vi.spyOn(Burgs, "assignRealmHubs").mockImplementation(() => {});
  });

  afterEach(() => {
    options.generation.burgs.limit = originalLimit;
    vi.restoreAllMocks();
  });

  it("keeps downtime on locked burgs and drops it with unlocked burgs", () => {
    Burgs.regenerate();

    expect(pack.burgs).toHaveLength(2); // the dummy slot plus the locked burg
    expect(pack.burgs[1]).toBe(locked);
    expect(pack.burgs[1].downtime).toEqual(DOWNTIME);
    expect(pack.burgs.some(burg => burg?.name === "No downtime")).toBe(false);
  });
});
