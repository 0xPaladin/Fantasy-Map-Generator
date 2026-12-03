// Colored rule-system pill (Pathfinder / FATE) shared by BurgOrganizationsEditor and KingdomSheet.

import { FateSheets } from "@/model/political/fate-sheets";
import type { RuleSystem } from "@/types/fate";
import { t } from "@/utils/i18n";

const SYSTEM_LABELS: Record<RuleSystem, string> = {
  pathfinder: "Pathfinder",
  fate: "FATE"
};

export function ruleSystemPillStyle(scopeSelector: string): string {
  return /* css */ `
    ${scopeSelector} .ruleSystemPicker { position: relative; display: inline-flex; align-items: center; }
    ${scopeSelector} .ruleSystemPill {
      border-radius: 1em; padding: 1px 0.65em; font-size: 0.88em; font-weight: 600;
      cursor: pointer; line-height: 1.5; white-space: nowrap;
    }
    ${scopeSelector} .ruleSystem--pathfinder { background: #fde8e8; border: 1px solid #e5a3a3; color: #8b1e1e; }
    ${scopeSelector} .ruleSystem--fate { background: #e3f2fd; border: 1px solid #90caf9; color: #0d47a1; }
    ${scopeSelector} .ruleSystemMenu {
      position: absolute; right: 0; top: calc(100% + 3px); z-index: 20;
      display: flex; flex-direction: column; min-width: 8.5em;
      background: #fff; border: 1px solid #c4c4c4; border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16); padding: 2px;
    }
    ${scopeSelector} .ruleSystemMenu[hidden] { display: none; }
    ${scopeSelector} .ruleSystemOption {
      border: 0; background: transparent; text-align: left; padding: 4px 8px;
      cursor: pointer; border-radius: 3px; font-size: 0.9em; white-space: nowrap;
    }
    ${scopeSelector} .ruleSystemOption:hover { background: #f0f4f8; }
    ${scopeSelector} .ruleSystemOption.active { font-weight: 600; }
  `;
}

export function renderRuleSystemPill(system: RuleSystem = FateSheets.getRuleSystem()): string {
  const options = (["pathfinder", "fate"] as const)
    .map(key => {
      const active = key === system;
      const prefix = active ? "✓ " : "";
      return `<button type="button" class="ruleSystemOption ${active ? "active" : ""}" data-rule-system="${key}">${prefix}${t(SYSTEM_LABELS[key])}</button>`;
    })
    .join("");

  return `<div class="ruleSystemPicker">
    <button
      type="button"
      class="ruleSystemPill ruleSystem--${system}"
      data-action="toggle-rule-menu"
      data-tip="${t("Click to switch rule system")}"
      aria-haspopup="menu"
    >${t(SYSTEM_LABELS[system])} ▾</button>
    <div class="ruleSystemMenu" role="menu" hidden>${options}</div>
  </div>`;
}

export function bindRuleSystemPill(root: HTMLElement, onSwitch: (next: RuleSystem) => void): () => void {
  const closeMenus = () => {
    root.querySelectorAll<HTMLElement>(".ruleSystemMenu").forEach(menu => {
      menu.hidden = true;
    });
  };

  const onRootClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const toggle = target.closest<HTMLElement>('[data-action="toggle-rule-menu"]');
    if (toggle) {
      const menu = toggle.parentElement?.querySelector<HTMLElement>(".ruleSystemMenu");
      if (!menu) return;
      const opening = menu.hidden;
      closeMenus();
      menu.hidden = !opening;
      return;
    }

    const option = target.closest<HTMLElement>("[data-rule-system]");
    if (!option?.dataset.ruleSystem) return;
    const next = option.dataset.ruleSystem as RuleSystem;
    closeMenus();
    FateSheets.setRuleSystem(next);
    onSwitch(next);
  };

  const onDocumentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target?.closest(".ruleSystemPicker")) closeMenus();
  };

  const onDocumentKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") closeMenus();
  };

  root.addEventListener("click", onRootClick);
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onDocumentKeydown);

  return () => {
    root.removeEventListener("click", onRootClick);
    document.removeEventListener("click", onDocumentClick);
    document.removeEventListener("keydown", onDocumentKeydown);
  };
}
