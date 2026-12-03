// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/model/graph/pack-generator", () => ({ Pack: { markChanged: vi.fn() } }));
vi.mock("@/model/units", () => ({
  getArea: (rawArea: number): number => rawArea * 9,
  getKmInDistanceUnit: () => 1.609344,
  getDistanceUnitRatio: () => 1 / 1.609344
}));
vi.mock("@/model/economy/accounts", () => ({ Accounts: { ofState: vi.fn(() => null) } }));
vi.mock("@/model/political/stability", () => ({ Stability: { get: vi.fn(() => null) } }));
vi.mock("@/model/society/development-generator", () => ({ Development: { getAverages: vi.fn(() => []) } }));
vi.mock("@/model/economy/corruption", () => ({
  Corruption: { ofState: vi.fn(() => 0), getStateTendency: vi.fn(() => 0) }
}));
vi.mock("@/model/economy/goods-generator", () => ({
  Goods: {
    get: vi.fn((id: number) =>
      id === 1 ? { name: "Wood", tags: [] } : id === 2 ? { name: "Iron", tags: ["ore"] } : undefined
    )
  }
}));
vi.mock("@/ui/tooltips", () => ({ tip: vi.fn() }));
vi.mock("@/utils/probability-utils", () => ({ rand: vi.fn() }));

import { Kingdom } from "@/model/political/kingdom";
import type { KingdomSettlement } from "@/types/kingdom";
import { rand } from "@/utils/probability-utils";
import { SettlementEditor } from "./settlement-editor";

type Pack = Record<string, unknown>;

function makePack(): Pack {
  return {
    cells: {
      i: [1, 2, 3],
      h: [30, 25, 80],
      biome: [4, 4, 11],
      r: [0, 5, 0],
      f: [0, 0, 0],
      province: [1, 1, 2],
      state: [1, 1, 1],
      good: [0, 1, 2],
      burg: [0, 1, 0],
      c: [[1], [0, 2], [1]]
    },
    features: [],
    markers: [],
    provinces: [
      { i: 1, name: "Alsdorf", state: 1 },
      { i: 2, name: "Highlands", state: 1 }
    ],
    burgs: [
      { i: 0, name: "Neutral", state: 0, cell: 0, population: 0 },
      { i: 1, name: "Capital", state: 1, cell: 1, population: 1.2 }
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

describe("SettlementEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(rand).mockImplementation((min?: number, max?: number) => {
      if (min === undefined) return 0.9;
      const low = max === undefined ? 0 : min;
      const high = max === undefined ? min : max;
      return Math.floor(0.9 * (high - low + 1)) + low;
    });
    document.body.innerHTML = `<div id="dialogs"></div><svg id="viewbox"></svg>`;
    vi.stubGlobal("options", {
      app: { mode: null },
      map: {
        units: {
          distance: { unit: "mi", scale: 3 },
          population: { scale: 1000, urbanization: { rate: 0.2 } },
          area: { unit: "square" }
        },
        goods: []
      }
    });
    vi.stubGlobal("pack", makePack());
  });

  const click = (selector: string): void => {
    document.querySelector(selector)!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  };
  const change = (selector: string, value: string): void => {
    const element = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    element.value = value;
    element.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const settlement = (): KingdomSettlement => (pack as { burgs: { kingdom?: KingdomSettlement }[] }).burgs[1].kingdom!;

  it("renders the cards, split layout, infrastructure row and building grid", () => {
    Kingdom.create(1, {});
    SettlementEditor.open(1);

    expect(document.getElementById("settlementEditorDialog")).not.toBeNull();
    expect(document.getElementById("seHeader")?.textContent).toContain("Village");
    expect(document.querySelector(".seGrowthCard")).not.toBeNull();
    expect(document.querySelectorAll(".sePill")).toHaveLength(3);
    expect(document.querySelector("[data-grow]")?.textContent).toBe("Force Grow");
    expect(document.querySelector(".seSplit .seLeft .seCard")).not.toBeNull();
    expect(document.querySelector(".seSplit .seRight .seInfoCard")).not.toBeNull();
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("Info");
    expect(document.querySelector(".seInfoCard")?.textContent).toContain(
      "Click on a piece of Infrastructure or Building to see its information."
    );
    expect(document.querySelector("[data-border-side='n']")).not.toBeNull();
    expect(document.querySelector("[data-infra-add]")).not.toBeNull();
    expect(document.getElementById("seBody")?.textContent).toContain("None");
    expect(document.querySelectorAll("[data-building-lot]")).toHaveLength(36);
  });

  it("sets borders and places a building from the building grid", () => {
    const sheet = Kingdom.create(1, {});
    sheet.rp = 100;
    for (const commodity of ["food", "lumber", "luxuries", "ore", "stone"] as const) sheet.commodities[commodity] = 10;
    SettlementEditor.open(1);

    change('[data-border-side="e"]', "water");
    expect(settlement().grids[0].borders.e).toBe("water");

    change('[data-building-lot="0"]', "houses");
    expect(settlement().structures[0]).toMatchObject({ structureId: "houses", lots: [0] });
    expect((document.querySelector('[data-building-lot="0"]') as HTMLSelectElement).value).toBe("houses");
    expect(document.querySelector(".seLotCell [data-info-key]")).not.toBeNull();
    expect(sheet.rp).toBe(100); // free building: no cost is charged
  });

  it("shows structure details in the info card", () => {
    Kingdom.create(1, {});
    SettlementEditor.open(1);
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("Info");

    change('[data-building-lot="0"]', "houses");
    click(".seLotCell [data-info-key]");
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("Houses");
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("DC 15");
  });

  it("shows the burg organization equivalent and links a structure to a burg building", () => {
    Kingdom.create(1, {});
    (pack as { burgs: { downtime?: unknown }[] }).burgs[1].downtime = {
      organizations: [],
      buildings: [{ id: "b1", name: "The Old Shop", templateId: "shop", rooms: [] }]
    };
    SettlementEditor.open(1);

    change('[data-building-lot="0"]', "generalStore");
    click(".seLotCell [data-info-key]");
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("Burg organizations");
    expect(document.querySelector(".seInfoCard")?.textContent).toContain("Shop");

    change("[data-link-building]", "b1");
    expect(settlement().structures[0].downtimeBuildingId).toBe("b1");
    expect((document.querySelector("[data-link-building]") as HTMLSelectElement).value).toBe("b1");
  });

  it("creates a burg building from a template when linking", () => {
    Kingdom.create(1, {});
    SettlementEditor.open(1);

    change('[data-building-lot="0"]', "generalStore");
    click(".seLotCell [data-info-key]");
    change("[data-link-building]", "template:shop");

    const downtime = (pack as { burgs: { downtime?: { buildings: unknown[] } }[] }).burgs[1].downtime;
    if (!downtime) throw new Error("expected downtime state");
    expect(downtime.buildings).toHaveLength(1);
    expect(downtime.buildings[0]).toMatchObject({ name: "General Store", templateId: "shop" });
    expect(settlement().structures[0].downtimeBuildingId).toBe((downtime.buildings[0] as { id: string }).id);
  });

  it("filters buildings by their own or the burg organization name", () => {
    Kingdom.create(1, {});
    SettlementEditor.open(1);
    const search = document.querySelector<HTMLInputElement>("#seBuildingSearch")!;

    search.value = "shop";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    let options = [...document.querySelectorAll<HTMLOptionElement>('[data-building-lot="0"] option')].map(o => o.value);
    expect(options).toContain("generalStore");
    expect(options).not.toContain("houses");

    search.value = "house";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    options = [...document.querySelectorAll<HTMLOptionElement>('[data-building-lot="0"] option')].map(o => o.value);
    expect(options).toContain("houses");
    expect(options).not.toContain("generalStore");
  });

  it("adds, edits and removes infrastructure rows", () => {
    Kingdom.create(1, {});
    SettlementEditor.open(1);

    click("[data-infra-add]");
    change("#seInfraDraft", "bridge");
    expect(settlement().structures[0]).toMatchObject({ structureId: "bridge", lots: [] });
    expect(settlement().grids[0].bridges.n).toBe(true);

    change("[data-infra-flags]", "e");
    expect(settlement().structures[0].border).toBe("e");
    expect(settlement().grids[0].bridges.e).toBe(true);
    expect(settlement().grids[0].bridges.n).toBeUndefined();

    click("[data-infra-remove]");
    expect(settlement().structures).toHaveLength(0);
  });

  it("grows the settlement when the checklist passes", () => {
    const sheet = Kingdom.create(1, {});
    sheet.level = 3;
    const created = Kingdom.ensureSettlement(1)!;
    const grid = created.grids[0];
    for (let lot = 0; lot < 4; lot += 1) {
      const id = `h${lot}`;
      created.structures.push({ id, structureId: "houses", grid: 0, lots: [lot], builtTurn: 1 });
      grid.lots[lot] = id;
    }
    SettlementEditor.open(1);

    expect(document.querySelector("[data-grow]")?.textContent).toBe("Grow");
    click("[data-grow]");

    expect(settlement().type).toBe("town");
    expect(document.getElementById("seHeader")?.textContent).toContain("Town");
    expect(document.querySelector(".seOutcome")?.textContent).toContain("grew to Town");
    expect(sheet.xp).toBe(60);
  });
});
