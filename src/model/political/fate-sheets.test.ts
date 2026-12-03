import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Routes } from "@/model/economy/routes-generator";
import { Options } from "@/model/options/options-model";
import { mapSchema } from "@/model/options/options-schema";
import { type Burg, Burgs } from "@/model/political/burgs-generator";
import { FateSheets } from "@/model/political/fate-sheets";
import type { State } from "@/model/political/states-generator";
import { Development } from "@/model/society/development-generator";
import { Population } from "@/model/society/population-generator";
import type { PackedGraph } from "@/types/packed-graph";

function createTestWorld(): void {
  globalThis.options = Options.getDefaultOptions();
  globalThis.grid = { points: [[0, 0]], cellsX: 1, cellsY: 1, spacing: 1 } as unknown as typeof grid;
  globalThis.pack = {
    cells: {
      i: [0, 1, 2],
      c: [[1, 2], [0], [0]],
      p: [
        [10, 10],
        [20, 20],
        [30, 30]
      ],
      s: [10, 10, 10],
      h: [25, 25, 25],
      f: [1, 1, 1],
      culture: [1, 1, 1],
      state: [1, 1, 1],
      province: [0, 0, 0],
      burg: [0, 1, 2],
      pop: [1, 1, 1],
      development: new Uint8Array([10, 10, 10])
    },
    features: [0, { i: 1, type: "island", land: true, border: false }] as unknown as PackedGraph["features"],
    cultures: [0, { i: 1, name: "Avarian", base: 1 }] as unknown as PackedGraph["cultures"],
    states: [
      {
        i: 0,
        name: "Neutrals",
        economy: {
          salesTax: 0,
          pollTax: 0,
          marketFee: 0,
          adjustments: [],
          budget: {},
          collected: 0,
          spent: {},
          pocketed: 0,
          treasury: 0,
          tariffs: []
        }
      },
      {
        i: 1,
        name: "Aldor",
        fullName: "Kingdom of Aldor",
        capital: 1,
        center: 1,
        culture: 1,
        economy: {
          salesTax: 0.1,
          pollTax: 0.1,
          marketFee: 50,
          adjustments: [],
          budget: {},
          collected: 0,
          spent: {},
          pocketed: 0,
          treasury: 0,
          tariffs: []
        }
      }
    ] as unknown as State[],
    provinces: [0] as unknown as PackedGraph["provinces"],
    burgs: [
      0 as unknown as Burg,
      { i: 1, name: "Aldor City", cell: 1, x: 20, y: 20, state: 1, culture: 1, capital: 1, population: 10 },
      { i: 2, name: "Port Oakhaven", cell: 2, x: 30, y: 30, state: 1, culture: 1, capital: 0, population: 5 }
    ],
    markets: [],
    deals: [],
    routes: []
  } as unknown as PackedGraph;
}

describe("FateSheets", () => {
  beforeEach(() => {
    createTestWorld();
  });

  it("defaults ruleSystem to pathfinder in options and mapSchema", () => {
    expect(FateSheets.getRuleSystem()).toBe("pathfinder");
    const legacyMap = { ...options.map } as Record<string, unknown>;
    delete legacyMap.ruleSystem;
    const parsed = mapSchema.parse(legacyMap);
    expect(parsed.ruleSystem).toBe("pathfinder");

    FateSheets.setRuleSystem("fate");
    expect(FateSheets.getRuleSystem()).toBe("fate");
    expect(options.map.ruleSystem).toBe("fate");
  });

  it("creates, edits, and cleans up burg FATE organizations", () => {
    const guild = FateSheets.addOrganization(1, "Silver Coin");
    expect(guild.id).toBe("forg1");
    expect(guild.name).toBe("Silver Coin");
    expect(guild.stress).toEqual({ boxes: [1, 2, 3], filled: [false, false, false] });

    FateSheets.withOrganization(1, guild.id, sheet => {
      FateSheets.addAspect(sheet, "Smugglers of the Low Tide");
      FateSheets.addSkillTier(sheet, 99);
      FateSheets.addSkill(sheet, 0, "Stealth");
      FateSheets.addFeat(sheet, { name: "Shadow Network", type: "exception", text: "Ignore harbor patrols" });
      FateSheets.toggleStressBox(sheet, 1);
      FateSheets.addStressBox(sheet);
      FateSheets.addConsequence(sheet, "Mild (-2): Compromised safehouse");
      FateSheets.setDescription(sheet, "Operates from the harbor.");
    });

    const stored = FateSheets.getBurgOrganizations(1)[0];
    expect(stored.aspects).toEqual(["Smugglers of the Low Tide"]);
    expect(stored.skills).toEqual([{ bonus: 8, skills: ["Stealth"] }]);
    expect(stored.feats).toEqual([{ name: "Shadow Network", type: "exception", text: "Ignore harbor patrols" }]);
    expect(stored.stress.boxes).toEqual([1, 2, 3, 4]);
    expect(stored.stress.filled).toEqual([false, true, false, false]);
    expect(stored.consequences).toEqual(["Mild (-2): Compromised safehouse"]);
    expect(stored.description).toBe("Operates from the harbor.");

    FateSheets.removeOrganization(1, guild.id);
    expect(pack.burgs[1].fate).toBeUndefined();
  });

  it("enforces cross-burg parent cycle detection and cleans up orphaned parents", () => {
    const parent = FateSheets.addOrganization(1, "Grand Syndicate");
    const child = FateSheets.addOrganization(2, "Oakhaven Cell");

    FateSheets.setOrganizationParent(2, child.id, { burgId: 1, organizationId: parent.id });
    expect(child.parent).toEqual({ burgId: 1, organizationId: parent.id });

    expect(() => FateSheets.setOrganizationParent(1, parent.id, { burgId: 1, organizationId: parent.id })).toThrow(
      /own parent/i
    );
    expect(() => FateSheets.setOrganizationParent(1, parent.id, { burgId: 2, organizationId: child.id })).toThrow(
      /cycle/i
    );

    FateSheets.removeOrganization(1, parent.id);
    expect(child.parent).toBeUndefined();
  });

  it("merges duplicate skill bonus tiers and keeps stress boxes/filled aligned", () => {
    const org = FateSheets.addOrganization(1, "Watch");
    FateSheets.withOrganization(1, org.id, sheet => {
      FateSheets.addSkillTier(sheet, 3);
      FateSheets.addSkill(sheet, 0, "Notice");
      FateSheets.addSkillTier(sheet, 2);
      FateSheets.addSkill(sheet, 1, "Fight");
      FateSheets.setSkillTierBonus(sheet, 1, 3);
      FateSheets.removeStressBox(sheet, 1);
    });

    expect(org.skills).toEqual([{ bonus: 3, skills: ["Notice", "Fight"] }]);
    expect(org.stress).toEqual({ boxes: [1, 3], filled: [false, false] });
  });

  it("manages state FATE kingdom sheets independently from Pathfinder kingdom sheets", () => {
    expect(FateSheets.hasKingdom(1)).toBe(false);
    const sheet = FateSheets.createKingdom(1);
    expect(FateSheets.hasKingdom(1)).toBe(true);
    expect(sheet.name).toBe("Aldor");

    FateSheets.withKingdom(1, s => {
      FateSheets.setName(s, "Crown of Aldor");
      FateSheets.addAspect(s, "Bastion of the West");
    });
    expect(FateSheets.getKingdom(1)?.name).toBe("Crown of Aldor");
    expect(pack.states[1].kingdom).toBeUndefined();

    FateSheets.removeKingdom(1);
    expect(FateSheets.hasKingdom(1)).toBe(false);
    expect(pack.states[1].fateKingdom).toBeUndefined();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("preserves burg.fate on locked burgs during Burgs.regenerate()", () => {
    options.generation.burgs.limit = 1;
    vi.spyOn(Population, "rankCells").mockImplementation(() => {});
    vi.spyOn(Development, "settle").mockImplementation(() => {});
    vi.spyOn(Development, "vacate").mockImplementation(() => {});
    vi.spyOn(Routes, "regenerate").mockImplementation(() => {});
    vi.spyOn(Burgs, "assignPorts").mockImplementation(() => {});
    vi.spyOn(Burgs, "specify").mockImplementation(() => {});
    vi.spyOn(Burgs, "assignRealmHubs").mockImplementation(() => {});

    pack.burgs[1].lock = true;
    FateSheets.addOrganization(1, "Locked Guild");
    Burgs.regenerate();
    expect(pack.burgs[1].fate?.organizations[0]?.name).toBe("Locked Guild");
  });
});
