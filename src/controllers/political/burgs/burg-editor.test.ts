// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/renderers/layers", () => ({ Layers: { show: vi.fn() } }));
vi.mock("@/ui/tooltips", () => ({ tip: vi.fn(), clearMainTip: vi.fn(), loadingTip: { start: vi.fn(), end: vi.fn() } }));
vi.mock("@/ui/map/viewbox-events", () => ({ applyDefaultViewboxEvents: vi.fn() }));
vi.mock("@/controllers", () => ({ Controllers: {} }));
vi.mock("@/renderers/draw-emblems", () => ({ removeEmblem: vi.fn() }));
vi.mock("@/renderers/emblems/renderer", () => ({ EmblemRenderer: { trigger: vi.fn() } }));
vi.mock("@/ui/dialog/dialog-helpers", async importActual => ({
  noteButton: (await importActual<typeof import("@/ui/dialog/dialog-helpers")>()).noteButton
}));

import { Controllers } from "@/controllers";
import { Production } from "@/model/economy/production-generator";
import { Burgs } from "@/model/political/burgs-generator";
import { Dialog } from "@/ui/dialog/dialog";
import { BurgEditor } from "./burg-editor";

const preview = "https://watabou.github.io/city-generator/?seed=1&size=55&preview=1";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

it("does not reparent a loaded preview when opening or closing the dialog", () => {
  document.body.innerHTML = '<div id="dialogs"></div><svg id="labels"></svg><svg id="burgIcons"></svg>';
  options.app.mode = null;
  vi.stubGlobal("grid", { cells: { temp: [20] } });
  vi.stubGlobal("pack", {
    burgs: [null, { i: 1, cell: 0, state: 0, name: "Polmabas", group: "city", population: 10 }],
    cells: { province: [0], g: [0], h: [30] },
    states: [{ name: "Neutrals" }],
    cultures: []
  });
  Object.assign(Burgs, { getPreview: () => ({ link: preview, preview }) });
  Object.assign(Production, { getBurgProduction: () => ({}) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  const reparentedPreviews: string[] = [];
  const append = HTMLElement.prototype.append;
  vi.spyOn(HTMLElement.prototype, "append").mockImplementation(function (this: HTMLElement, ...nodes) {
    for (const node of nodes) {
      if (node instanceof HTMLElement && node.id === "burgEditor")
        reparentedPreviews.push(...Array.from(node.querySelectorAll("iframe"), frame => frame.src));
    }
    return append.apply(this, nodes);
  });

  BurgEditor.open(1);

  expect(reparentedPreviews).toEqual([]);
  expect(Dialog.isOpen("burgEditor")).toBe(true);
  expect(document.querySelector<HTMLInputElement>("#burgName")!.value).toBe("Polmabas");
  const frames = document.querySelectorAll<HTMLIFrameElement>(".dialog-window #burgPreviewObject iframe");
  expect(frames).toHaveLength(1);
  expect(frames[0].src).toBe(preview);

  Dialog.close("burgEditor");

  expect(reparentedPreviews).toEqual([]);
  expect(document.getElementById("burgEditor")).toBeNull();
});

it("shows the OpenCiv city state and opens the Living inspector", () => {
  document.body.innerHTML = '<div id="dialogs"></div><svg id="labels"></svg><svg id="burgIcons"></svg>';
  options.app.mode = null;
  vi.stubGlobal("grid", { cells: { temp: [20] } });

  const inspect = vi.fn();
  Object.assign(Controllers, { LivingPlanEditor: { inspect } });

  vi.stubGlobal("pack", {
    burgs: [null, { i: 1, cell: 0, state: 0, name: "Polmabas", group: "city", population: 10 }],
    cells: { province: [0], g: [0], h: [30], religion: [1] },
    states: [{ name: "Neutrals" }],
    cultures: [],
    religions: [
      { i: 0, name: "No religion" },
      { i: 1, name: "Solar Church" }
    ],
    history: {
      living: {
        burgs: {
          1: {
            burgId: 1,
            baseTier: 5,
            isMajor: true,
            hp: 210,
            maxHp: 250,
            buildings: [],
            construction: { buildingId: "monument", turnsLeft: 2 }
          }
        }
      }
    }
  });
  Object.assign(Burgs, { getPreview: () => ({ link: preview, preview }) });
  Object.assign(Production, { getBurgProduction: () => ({}) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  BurgEditor.open(1);

  const section = document.getElementById("burgLivingSection");
  expect(section?.style.display).toBe("block");
  expect(section?.textContent).toContain("HP 210/250");
  expect(section?.textContent).toContain("Solar Church");
  expect(section?.textContent).toContain("Building: monument");
  expect(section?.textContent).toContain("2 seasons left");

  document.getElementById("burgLivingOpen")!.click();
  expect(inspect).toHaveBeenCalledWith("burg", 1);
});

it("summarises downtime and opens the organizations editor", () => {
  document.body.innerHTML = '<div id="dialogs"></div><svg id="labels"></svg><svg id="burgIcons"></svg>';
  options.app.mode = null;
  vi.stubGlobal("grid", { cells: { temp: [20] } });
  const manage = vi.fn();
  Object.assign(Controllers, { BurgOrganizationsEditor: { open: manage } });
  vi.stubGlobal("pack", {
    burgs: [
      null,
      {
        i: 1,
        cell: 0,
        state: 0,
        name: "Polmabas",
        group: "city",
        population: 10,
        downtime: {
          organizations: [
            {
              id: "org1",
              name: "Dockside Guild",
              teams: [{ id: "t1", teamId: "soldiers", targetCapital: "gp" }],
              buildingIds: []
            }
          ],
          buildings: []
        }
      }
    ],
    cells: { province: [0], g: [0], h: [30] },
    states: [{ name: "Neutrals" }],
    cultures: []
  });
  Object.assign(Burgs, { getPreview: () => ({ link: preview, preview }) });
  Object.assign(Production, { getBurgProduction: () => ({}) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  BurgEditor.open(1);

  const summary = document.getElementById("burgDowntimeSummary")!;
  expect(summary.textContent).toContain("1 orgs");
  expect(summary.textContent).toContain("5");
  expect(summary.textContent).toContain("0 buildings");
  expect(summary.querySelector(".icon-user")).not.toBeNull();
  document.getElementById("burgDowntimeManage")!.click();
  expect(manage).toHaveBeenCalledWith(1, expect.any(Function));
});

it("summarises the kingdom settlement and opens the Settlement Editor", () => {
  document.body.innerHTML = '<div id="dialogs"></div><svg id="labels"></svg><svg id="burgIcons"></svg>';
  options.app.mode = null;
  options.map.ruleSystem = "pathfinder";
  vi.stubGlobal("grid", { cells: { temp: [20] } });
  const manage = vi.fn();
  Object.assign(Controllers, { SettlementEditor: { open: manage } });
  vi.stubGlobal("pack", {
    burgs: [
      null,
      {
        i: 1,
        cell: 0,
        state: 1,
        name: "Polmabas",
        group: "city",
        population: 10,
        kingdom: { type: "village", grids: [], structures: [] }
      }
    ],
    cells: { province: [0], g: [0], h: [30] },
    states: [
      { name: "Neutrals" },
      { name: "Valoria", fullName: "Kingdom of Valoria", kingdom: { version: 1, name: "Valoria" } }
    ],
    cultures: []
  });
  Object.assign(Burgs, { getPreview: () => ({ link: preview, preview }) });
  Object.assign(Production, { getBurgProduction: () => ({}) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  BurgEditor.open(1);

  const line = document.getElementById("burgKingdomLine")!;
  expect(line.style.display).toBe("flex");
  expect(document.getElementById("burgKingdomSummary")?.textContent).toContain("Village");
  document.getElementById("burgKingdomManage")!.click();
  expect(manage).toHaveBeenCalledWith(1, expect.any(Function));
});

it("summarises FATE organizations when ruleSystem is fate", () => {
  document.body.innerHTML = '<div id="dialogs"></div><svg id="labels"></svg><svg id="burgIcons"></svg>';
  options.app.mode = null;
  options.map.ruleSystem = "fate";
  vi.stubGlobal("grid", { cells: { temp: [20] } });
  Object.assign(Controllers, { BurgOrganizationsEditor: { open: vi.fn() } });
  vi.stubGlobal("pack", {
    burgs: [
      null,
      {
        i: 1,
        cell: 0,
        state: 0,
        name: "Polmabas",
        group: "city",
        population: 10,
        fate: {
          organizations: [
            {
              id: "forg1",
              name: "Silver Guild",
              aspects: [],
              skills: [],
              feats: [],
              stress: { boxes: [1, 2, 3], filled: [false, false, false] },
              consequences: [],
              description: ""
            }
          ]
        }
      }
    ],
    cells: { province: [0], g: [0], h: [30] },
    states: [{ name: "Neutrals" }],
    cultures: []
  });
  Object.assign(Burgs, { getPreview: () => ({ link: preview, preview }) });
  Object.assign(Production, { getBurgProduction: () => ({}) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  BurgEditor.open(1);

  const summary = document.getElementById("burgDowntimeSummary")!;
  expect(summary.textContent).toBe("1 orgs • FATE");
});
