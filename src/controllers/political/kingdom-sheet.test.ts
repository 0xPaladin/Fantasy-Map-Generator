// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/model/graph/pack-generator", () => ({ Pack: { markChanged: vi.fn() } }));
vi.mock("@/model/units", () => ({
  getArea: (rawArea: number): number => rawArea * 9, // distance scale 3
  getKmInDistanceUnit: () => 1.609344, // miles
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
vi.mock("@/ui/map/highlight", () => ({ highlightElement: vi.fn() }));
vi.mock("@/utils/probability-utils", () => ({ rand: vi.fn() }));
vi.mock("@/controllers", () => ({ Controllers: { SettlementEditor: { open: vi.fn() } } }));

import { Controllers } from "@/controllers";
import { highlightElement } from "@/ui/map/highlight";
import { tip } from "@/ui/tooltips";
import { rand } from "@/utils/probability-utils";
import { KingdomSheet } from "./kingdom-sheet";

describe("KingdomSheet dialog", () => {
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
    vi.stubGlobal("pack", {
      cells: {
        i: [1, 2, 3],
        h: [30, 25, 80],
        biome: [4, 4, 11],
        r: [0, 5, 0],
        f: [0, 0, 0],
        province: [1, 1, 2],
        state: [1, 1, 1],
        good: [0, 1, 2, 0],
        burg: [0, 1, 0]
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
    });
  });

  const click = (selector: string): void => {
    document.querySelector(selector)!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  };
  const change = (selector: string): void => {
    document.querySelector(selector)!.dispatchEvent(new Event("change", { bubbles: true }));
  };

  it("renders the creation view for a state without a sheet", () => {
    KingdomSheet.open(1);

    expect(document.getElementById("kingdomSheetDialog")).not.toBeNull();
    expect(document.getElementById("ksHeader")?.textContent).toContain("No kingdom sheet");
    expect((document.getElementById("kingdomSheetName") as HTMLInputElement).value).toBe("Valoria");
    expect(document.getElementById("kingdomSheetCreate")).not.toBeNull();
  });

  it("founds a kingdom and renders the Overview tab", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    const kingdom = (pack.states[1] as { kingdom?: { name: string } }).kingdom;
    expect(kingdom?.name).toBe("Valoria");
    // identity selects preselect the suggestions
    const charter = document.querySelector<HTMLSelectElement>('.ksIdentitySelect[data-kind="charter"]');
    expect(charter?.value).toBe("open");
    // overview cards: abilities+ruins, personnel, income/treasury
    const body = document.getElementById("ksBody")?.textContent ?? "";
    expect(body).toContain("Ability scores & Ruins");
    expect(body).toContain("Personnel");
    expect(body).toContain("Income per turn");
    expect(body).toContain("Stock");
    // the RP row shows the dice average per turn and the dice as potential
    expect(body).toContain("12.5");
    expect(body).toContain("1d4");
    // editable unrest/fame row and ruin inputs live in the Overview
    expect(document.querySelector<HTMLInputElement>('.ksNumberInput[data-field="unrest"]')).not.toBeNull();
    expect(document.querySelector<HTMLInputElement>('.ksNumberInput[data-field="fame"]')).not.toBeNull();
    expect(
      document.querySelector<HTMLInputElement>('.ksNumberInput[data-field="ruinPoints"][data-ruin="corruption"]')
    ).not.toBeNull();
    // treasury inputs reflect the sheet
    expect(document.querySelector<HTMLInputElement>('.ksNumberInput[data-field="rp"]')?.value).toBe("0");
    expect(
      document.querySelector<HTMLInputElement>('.ksNumberInput[data-field="commodity"][data-commodity="food"]')?.value
    ).toBe("0");
    // skills table with rank selects, seeded ranks applied
    const tradeRank = document.querySelector<HTMLSelectElement>('.ksRankSelect[data-skill="trade"]');
    expect(tradeRank?.value).toBe("trained");
    // feats table lists the government's bonus feat
    expect(document.querySelector('[data-feat-remove="fortifiedFiefs"]')).not.toBeNull();
    expect(document.getElementById("kingdomSheetFeatSelect")).not.toBeNull();
  });

  it("edits the treasury, unrest, ruins and fame through the inputs", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    const kingdom = () =>
      (
        pack.states[1] as {
          kingdom: {
            rp: number;
            commodities: Record<string, number>;
            unrest: number;
            famePoints: number;
            ruins: Record<string, { points: number; penalty: number }>;
          };
        }
      ).kingdom;

    const setInput = (selector: string, value: string): void => {
      const input = document.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      change(selector);
    };

    setInput('.ksNumberInput[data-field="rp"]', "17");
    expect(kingdom().rp).toBe(17);
    setInput('.ksNumberInput[data-field="commodity"][data-commodity="food"]', "99");
    expect(kingdom().commodities.food).toBe(99); // GM may exceed the displayed storage
    setInput('.ksNumberInput[data-field="unrest"]', "7");
    expect(kingdom().unrest).toBe(7);
    setInput('.ksNumberInput[data-field="fame"]', "2");
    expect(kingdom().famePoints).toBe(2);
    setInput('.ksNumberInput[data-field="ruinPoints"][data-ruin="crime"]', "3");
    setInput('.ksNumberInput[data-field="ruinPenalty"][data-ruin="crime"]', "1");
    expect(kingdom().ruins.crime).toMatchObject({ points: 3, penalty: 1 });
  });

  it("trains and untrains skills through the rank selects", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    // free a slot first: the cap is 6 trained skills at level 1
    const trade = document.querySelector<HTMLSelectElement>('.ksRankSelect[data-skill="trade"]')!;
    trade.value = "untrained";
    change('.ksRankSelect[data-skill="trade"]');
    const kingdom = () => (pack.states[1] as { kingdom?: { proficiencies: Record<string, string> } }).kingdom!;
    expect(kingdom().proficiencies.trade).toBeUndefined();

    const boating = document.querySelector<HTMLSelectElement>('.ksRankSelect[data-skill="boating"]')!;
    boating.value = "trained";
    change('.ksRankSelect[data-skill="boating"]');
    expect(kingdom().proficiencies.boating).toBe("trained");

    // the cap holds: the kingdom already has 6 trained skills again
    const engineering = document.querySelector<HTMLSelectElement>('.ksRankSelect[data-skill="engineering"]')!;
    engineering.value = "trained";
    change('.ksRankSelect[data-skill="engineering"]');
    expect(tip).toHaveBeenCalled();
    expect(kingdom().proficiencies.engineering).toBeUndefined();
  });

  it("updates identity through the charter, government and heartland selects", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    const charter = document.querySelector<HTMLSelectElement>('.ksIdentitySelect[data-kind="charter"]')!;
    charter.value = "conquest";
    change('.ksIdentitySelect[data-kind="charter"]');

    const kingdom = (
      pack.states[1] as {
        kingdom?: { charter: string; abilities: Record<string, number>; proficiencies: Record<string, string> };
      }
    ).kingdom!;
    expect(kingdom.charter).toBe("conquest");
    expect(kingdom.abilities.loyalty).toBe(12); // conquest's Loyalty boost
    expect(kingdom.proficiencies.trade).toBe("trained"); // user-managed ranks survive
  });

  it("adds and removes kingdom feats", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    const featsBefore = ((pack.states[1] as { kingdom?: { feats: string[] } }).kingdom?.feats ?? []).length;
    const select = document.getElementById("kingdomSheetFeatSelect") as HTMLSelectElement;
    select.value = "skillTraining";
    click("#kingdomSheetFeatAdd");
    const kingdom = (pack.states[1] as { kingdom?: { feats: string[] } }).kingdom!;
    expect(kingdom.feats.filter(feat => feat === "skillTraining")).toHaveLength(1);
    expect(kingdom.feats.length).toBe(featsBefore + 1);

    click('[data-feat-remove="skillTraining"]');
    expect(kingdom.feats.filter(feat => feat === "skillTraining")).toHaveLength(0);
  });

  it("renders the Territory and Settlements tabs", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    click('.tabBtn[data-tab="territory"]');
    const territory = document.getElementById("ksBody")?.textContent ?? "";
    expect(territory).toContain("provinces");
    expect(territory).toContain("Commodities");
    expect(territory).toContain("Alsdorf");
    expect(territory).toContain("Highlands");
    // the commodity column shows the same yield as the Overview potential
    expect(territory).toContain("Lumber ×2");
    expect(territory).toContain("Ore ×2");

    click('.tabBtn[data-tab="settlements"]');
    expect(document.getElementById("ksBody")?.textContent).toContain("Capital");
  });

  it("opens the Settlement Editor from the Settlements tab pencil", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    click('.tabBtn[data-tab="settlements"]');

    click('[data-settlement="1"]');
    expect(Controllers.SettlementEditor.open).toHaveBeenCalledWith(1, expect.any(Function));
  });

  it("highlights a province while hovering its Territory row", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    click('.tabBtn[data-tab="territory"]');

    const row = document.querySelector("[data-province-id='1']")!;
    row.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect(highlightElement).toHaveBeenCalledTimes(1);

    row.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
    row.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect(highlightElement).toHaveBeenCalledTimes(2);
  });

  it("adds and removes province improvements from the Territory tab", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    click('.tabBtn[data-tab="territory"]');
    const kingdom = () =>
      (pack.states[1] as { kingdom: { provinces: Record<string, { improvements: string[] }> } }).kingdom;

    const select = document.querySelector<HTMLSelectElement>('[data-province-improvement="province:1"]')!;
    select.value = "roads";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(kingdom().provinces["province:1"].improvements).toContain("roads");

    document.querySelector<HTMLElement>('[data-remove-improvement="roads"]')!.click();
    expect(kingdom().provinces["province:1"].improvements).not.toContain("roads");
  });

  it("projects the next turn and advances the counter without bookkeeping", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    click('.tabBtn[data-tab="turn"]');
    const kingdom = () =>
      (
        pack.states[1] as {
          kingdom: { rp: number; phase: string; turn: number; turnFlags: Record<string, unknown>; log: unknown[] };
        }
      ).kingdom;

    expect(document.getElementById("ksBody")?.textContent).toContain("If you take a turn now");
    expect(document.getElementById("ksBody")?.textContent).toContain("Event check");
    expect(kingdom().turn).toBe(1);
    const rp = kingdom().rp;

    click('[data-activity="harvestCrops"]');
    click('[data-turn="runnerRoll"]');
    expect(kingdom().turnFlags["activity:region"]).toBe(1);
    expect(document.getElementById("ksBody")?.textContent).toContain("+1 Food");

    click('[data-turn="nextTurn"]');
    expect(kingdom().turn).toBe(2);
    expect(kingdom().rp).toBe(rp); // the projection is not applied automatically
    expect(kingdom().phase).toBe("upkeep");
  });

  it("resolves events from the Events tab", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    click('.tabBtn[data-tab="events"]');
    const kingdom = () =>
      (pack.states[1] as { kingdom: { turnFlags: Record<string, unknown>; activeEvents: unknown[] } }).kingdom;

    click("[data-event-trigger]"); // triggers the first event in the picker
    const eventId = kingdom().turnFlags.eventOccurred as string;
    expect(eventId).toBeTruthy();
    expect(document.querySelector<HTMLDetailsElement>("details.ksDetails")?.open).toBe(false);

    const mode = document.querySelector<HTMLSelectElement>(`#ksEventMode-${eventId}`)!;
    mode.value = "pass";
    click(`[data-event-resolve="${eventId}"]`);
    expect(kingdom().turnFlags[`eventResolved:${eventId}`]).toBe(true);
    expect(document.getElementById("ksBody")?.textContent).toContain("GM pass");
    expect(document.getElementById("ksBody")?.textContent).toContain("Resolution");
  });

  it("syncs from the map and removes the sheet via the footer", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");

    click("#kingdomSheetSync");
    expect((pack.states[1] as { kingdom?: { rp: number } }).kingdom).toBeTruthy();

    click("#kingdomSheetRemove");
    const confirmButton = [...document.querySelectorAll<HTMLButtonElement>(".dialog-window button")].find(
      button => button.textContent === "Remove"
    );
    expect(confirmButton).toBeTruthy();
    confirmButton!.click();
    expect((pack.states[1] as { kingdom?: unknown }).kingdom).toBeUndefined();
  });

  it("switches to FATE mode via the rule-system pill, creates a FATE kingdom sheet, and preserves Pathfinder data", () => {
    KingdomSheet.open(1);
    click("#kingdomSheetCreate");
    expect((pack.states[1] as { kingdom?: { name: string } }).kingdom?.name).toBe("Valoria");

    click('[data-action="toggle-rule-menu"]');
    click('[data-rule-system="fate"]');

    expect((options.map as { ruleSystem?: string }).ruleSystem).toBe("fate");
    expect(document.querySelector<HTMLElement>(".dialogTabs")!.style.display).toBe("none");
    expect(document.querySelector(".ruleSystemPill")!.textContent).toContain("FATE");
    expect(document.getElementById("fateKingdomCreate")).not.toBeNull();
    expect((pack.states[1] as { fateKingdom?: unknown }).fateKingdom).toBeUndefined();

    const createName = document.getElementById("fateKingdomCreateName") as HTMLInputElement;
    createName.value = "Valorian Crown";
    click("#fateKingdomCreate");

    const fateKingdom = (pack.states[1] as { fateKingdom?: { name: string; aspects: string[] } }).fateKingdom;
    expect(fateKingdom?.name).toBe("Valorian Crown");

    click('[data-fate-action="add-aspect"][data-fate-scope="kingdom"]');
    const aspectInput = document.querySelector<HTMLInputElement>('.fateAspectInput[data-fate-scope="kingdom"]')!;
    aspectInput.value = "Bastion of the High Peaks";
    change('.fateAspectInput[data-fate-scope="kingdom"]');
    expect(fateKingdom?.aspects).toEqual(["Bastion of the High Peaks"]);

    // Switch back to Pathfinder and confirm both sheets remain intact
    click('[data-action="toggle-rule-menu"]');
    click('[data-rule-system="pathfinder"]');
    expect((pack.states[1] as { kingdom?: { name: string } }).kingdom?.name).toBe("Valoria");
    expect((pack.states[1] as { fateKingdom?: { aspects: string[] } }).fateKingdom?.aspects).toEqual([
      "Bastion of the High Peaks"
    ]);
  });

  it("removes a FATE kingdom sheet via the footer", () => {
    (options.map as { ruleSystem?: string }).ruleSystem = "fate";
    KingdomSheet.open(1);
    click("#fateKingdomCreate");
    expect((pack.states[1] as { fateKingdom?: unknown }).fateKingdom).toBeTruthy();

    click("#fateKingdomRemove");
    const confirmButton = [...document.querySelectorAll<HTMLButtonElement>(".dialog-window button")].find(
      button => button.textContent === "Remove"
    );
    expect(confirmButton).toBeTruthy();
    confirmButton!.click();
    expect((pack.states[1] as { fateKingdom?: unknown }).fateKingdom).toBeUndefined();
  });
});
