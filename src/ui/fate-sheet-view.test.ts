// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Options } from "@/model/options/options-model";
import { FateSheets } from "@/model/political/fate-sheets";
import type { FateSheet } from "@/types/fate";
import type { PackedGraph } from "@/types/packed-graph";
import { bindFateSheetEvents, renderFateSheetBody } from "./fate-sheet-view";
import { bindRuleSystemPill, renderRuleSystemPill } from "./rule-system-pill";

describe("RuleSystemPill", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    globalThis.options = Options.getDefaultOptions();
    globalThis.pack = { burgs: [], states: [] } as unknown as PackedGraph;
  });

  it("renders the active colored pill, toggles the menu, and switches options.map.ruleSystem", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const onSwitch = vi.fn();

    const redraw = () => {
      root.innerHTML = renderRuleSystemPill();
    };
    redraw();
    const cleanup = bindRuleSystemPill(root, next => {
      onSwitch(next);
      redraw();
    });

    const pill = root.querySelector<HTMLButtonElement>(".ruleSystemPill")!;
    expect(pill.classList.contains("ruleSystem--pathfinder")).toBe(true);
    expect(pill.textContent).toContain("Pathfinder");

    pill.click();
    const menu = root.querySelector<HTMLElement>(".ruleSystemMenu")!;
    expect(menu.hidden).toBe(false);

    root.querySelector<HTMLButtonElement>('[data-rule-system="fate"]')!.click();
    expect(options.map.ruleSystem).toBe("fate");
    expect(onSwitch).toHaveBeenCalledWith("fate");
    expect(root.querySelector(".ruleSystemPill")?.classList.contains("ruleSystem--fate")).toBe(true);
    expect(root.querySelector(".ruleSystemPill")?.textContent).toContain("FATE");

    root.querySelector<HTMLButtonElement>('[data-action="toggle-rule-menu"]')!.click();
    expect(root.querySelector<HTMLElement>(".ruleSystemMenu")!.hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(root.querySelector<HTMLElement>(".ruleSystemMenu")!.hidden).toBe(true);

    cleanup();
  });
});

describe("FateSheetView", () => {
  let sheet: FateSheet;
  let root: HTMLElement;

  const render = () => {
    root.innerHTML = renderFateSheetBody("test-scope", sheet);
  };

  beforeEach(() => {
    document.body.innerHTML = "";
    globalThis.options = Options.getDefaultOptions();
    globalThis.pack = { burgs: [], states: [] } as unknown as PackedGraph;
    sheet = FateSheets.createDefaultSheet("Silver Guild");
    root = document.createElement("div");
    document.body.appendChild(root);
    bindFateSheetEvents(root, (_scope, apply) => {
      apply(sheet);
      render();
    });
    render();
  });

  it("adds, edits, and removes aspects, consequences, and description", () => {
    root.querySelector<HTMLButtonElement>('[data-fate-action="add-aspect"]')!.click();
    const aspectInput = root.querySelector<HTMLInputElement>(".fateAspectInput")!;
    aspectInput.value = "Merchant Princes of the Bay";
    aspectInput.dispatchEvent(new Event("change", { bubbles: true }));
    expect(sheet.aspects).toEqual(["Merchant Princes of the Bay"]);

    root.querySelector<HTMLButtonElement>('[data-fate-action="add-consequence"]')!.click();
    const consInput = root.querySelector<HTMLInputElement>(".fateConsequenceInput")!;
    consInput.value = "Mild (-2): Frozen Harbor Assets";
    consInput.dispatchEvent(new Event("change", { bubbles: true }));
    expect(sheet.consequences).toEqual(["Mild (-2): Frozen Harbor Assets"]);

    const desc = root.querySelector<HTMLTextAreaElement>(".fateDescription")!;
    desc.value = "Controls coastal trade.";
    desc.dispatchEvent(new Event("change", { bubbles: true }));
    expect(sheet.description).toBe("Controls coastal trade.");

    root.querySelector<HTMLButtonElement>('[data-fate-action="remove-aspect"]')!.click();
    expect(sheet.aspects).toEqual([]);
  });

  it("manages skill tiers (1-8), skill chips, feats, and stress boxes", () => {
    root.querySelector<HTMLButtonElement>('[data-fate-action="add-skill-tier"]')!.click();
    const bonusSelect = root.querySelector<HTMLSelectElement>(".fateSkillBonus")!;
    bonusSelect.value = "6";
    bonusSelect.dispatchEvent(new Event("change", { bubbles: true }));

    const skillInput = root.querySelector<HTMLInputElement>(".fateSkillNew")!;
    skillInput.value = "Resources";
    root.querySelector<HTMLButtonElement>('[data-fate-action="add-skill"]')!.click();
    expect(sheet.skills).toEqual([{ bonus: 6, skills: ["Resources"] }]);

    root.querySelector<HTMLButtonElement>('[data-fate-action="remove-skill"]')!.click();
    expect(sheet.skills).toEqual([{ bonus: 6, skills: [] }]);

    root.querySelector<HTMLButtonElement>('[data-fate-action="add-feat"]')!.click();
    const featName = root.querySelector<HTMLInputElement>(".fateFeatName")!;
    featName.value = "Deep Pockets";
    featName.dispatchEvent(new Event("change", { bubbles: true }));
    const featType = root.querySelector<HTMLSelectElement>(".fateFeatType")!;
    featType.value = "swap";
    featType.dispatchEvent(new Event("change", { bubbles: true }));
    const featText = root.querySelector<HTMLInputElement>(".fateFeatText")!;
    featText.value = "Use Resources in place of Rapport for bribes.";
    featText.dispatchEvent(new Event("change", { bubbles: true }));
    expect(sheet.feats).toEqual([
      { name: "Deep Pockets", type: "swap", text: "Use Resources in place of Rapport for bribes." }
    ]);

    root.querySelector<HTMLButtonElement>('[data-fate-action="toggle-stress"][data-index="0"]')!.click();
    expect(sheet.stress.filled[0]).toBe(true);
    root.querySelector<HTMLButtonElement>('[data-fate-action="add-stress"]')!.click();
    expect(sheet.stress.boxes).toEqual([1, 2, 3, 4]);
    const stressVal = root.querySelector<HTMLInputElement>('.fateStressVal[data-index="3"]')!;
    stressVal.value = "5";
    stressVal.dispatchEvent(new Event("change", { bubbles: true }));
    expect(sheet.stress.boxes[3]).toBe(5);
  });
});
