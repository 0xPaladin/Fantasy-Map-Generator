// Shared FATE character sheet view & delegated event binding for Organizations and States/Kingdoms.

import { FateSheets } from "@/model/political/fate-sheets";
import type { FateFeatType, FateSheet } from "@/types/fate";
import { escapeHtml } from "@/utils";
import { t } from "@/utils/i18n";

const SKILL_LADDER: Record<number, string> = {
  1: "Average",
  2: "Fair",
  3: "Good",
  4: "Great",
  5: "Superb",
  6: "Fantastic",
  7: "Epic",
  8: "Legendary"
};

const FEAT_TYPES: readonly { id: FateFeatType; label: string }[] = [
  { id: "bonus", label: "Bonus" },
  { id: "swap", label: "Swap" },
  { id: "exception", label: "Exception" }
];

export function fateSheetStyle(scopeSelector: string): string {
  return /* css */ `
    ${scopeSelector} .fateBody { display: flex; flex-direction: column; gap: 8px; margin-top: 6px; }
    ${scopeSelector} .fateSection { border: 1px solid #e2e2e2; border-radius: 4px; padding: 5px 7px; background: #fafafa; }
    ${scopeSelector} .fateSectionHead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; font-weight: 600; font-size: 0.9em; }
    ${scopeSelector} .fateList { display: flex; flex-direction: column; gap: 4px; }
    ${scopeSelector} .fateRow { display: flex; align-items: center; gap: 4px; min-width: 0; }
    ${scopeSelector} .fateRow input, ${scopeSelector} .fateRow select { min-width: 0; }
    ${scopeSelector} .fateGrow { flex: 1 1 auto; }
    ${scopeSelector} .fateSkillRow { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; padding: 3px 0; border-bottom: 1px solid #eee; }
    ${scopeSelector} .fateSkillRow:last-child { border-bottom: 0; }
    ${scopeSelector} .fateSkillChips { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; flex: 1 1 14em; }
    ${scopeSelector} .fateSkillChip {
      display: inline-flex; align-items: center; gap: 3px; background: #e3f2fd;
      border: 1px solid #90caf9; color: #0d47a1; border-radius: 1em; padding: 0 0.45em; font-size: 0.88em;
    }
    ${scopeSelector} .fateSkillNew { width: 8.5em; }
    ${scopeSelector} .fateFeatName { flex: 0 1 11em; }
    ${scopeSelector} .fateFeatType { flex: 0 0 7.5em; }
    ${scopeSelector} .fateFeatText { flex: 1 1 14em; }
    ${scopeSelector} .fateStressTrack { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    ${scopeSelector} .fateStressItem { display: inline-flex; align-items: center; gap: 2px; }
    ${scopeSelector} .fateStressBox {
      min-width: 2em; height: 2em; border: 2px solid #5c6bc0; border-radius: 4px;
      background: #fff; color: #1a237e; font-weight: 700; cursor: pointer; padding: 0 4px;
    }
    ${scopeSelector} .fateStressBox.filled { background: #1e88e5; border-color: #0d47a1; color: #fff; }
    ${scopeSelector} .fateStressVal { width: 3em; text-align: center; font-size: 0.85em; }
    ${scopeSelector} .fateDescription { width: 100%; min-height: 4em; resize: vertical; box-sizing: border-box; }
    ${scopeSelector} .fateRemoveBtn { border: 0; background: none; color: #b71c1c; cursor: pointer; font-weight: 700; padding: 0 4px; }
    ${scopeSelector} .fateMuted { opacity: 0.65; font-size: 0.88em; font-style: italic; }
  `;
}

export function renderFateSheetBody(scopeKey: string, sheet: FateSheet): string {
  const scope = escapeHtml(scopeKey);

  const aspectsHtml = sheet.aspects.length
    ? sheet.aspects
        .map(
          (aspect, index) => `<div class="fateRow">
            <input class="fateAspectInput fateGrow" data-fate-scope="${scope}" data-index="${index}" value="${escapeHtml(aspect)}" placeholder="${t("Aspect (e.g. High Concept, Trouble…)")}" />
            <button type="button" class="fateRemoveBtn" data-fate-action="remove-aspect" data-fate-scope="${scope}" data-index="${index}" data-tip="${t("Remove")}">×</button>
          </div>`
        )
        .join("")
    : `<div class="fateMuted">${t("No aspects")}</div>`;

  const skillsHtml = sheet.skills.length
    ? sheet.skills
        .map((tier, tierIndex) => {
          const bonusOptions = [8, 7, 6, 5, 4, 3, 2, 1]
            .map(
              rank =>
                `<option value="${rank}" ${tier.bonus === rank ? "selected" : ""}>+${rank} (${t(SKILL_LADDER[rank])})</option>`
            )
            .join("");
          const chips = tier.skills
            .map(
              (skill, skillIndex) => `<span class="fateSkillChip">
                ${escapeHtml(skill)}
                <button type="button" class="fateRemoveBtn" data-fate-action="remove-skill" data-fate-scope="${scope}" data-tier="${tierIndex}" data-skill="${skillIndex}" data-tip="${t("Remove")}">×</button>
              </span>`
            )
            .join("");
          return `<div class="fateSkillRow" data-tier="${tierIndex}">
            <select class="fateSkillBonus" data-fate-scope="${scope}" data-tier="${tierIndex}">${bonusOptions}</select>
            <div class="fateSkillChips">
              ${chips}
              <input class="fateSkillNew" data-fate-scope="${scope}" data-tier="${tierIndex}" placeholder="${t("+ skill")}" />
              <button type="button" data-fate-action="add-skill" data-fate-scope="${scope}" data-tier="${tierIndex}">+</button>
            </div>
            <button type="button" class="fateRemoveBtn" data-fate-action="remove-skill-tier" data-fate-scope="${scope}" data-tier="${tierIndex}" data-tip="${t("Remove tier")}">×</button>
          </div>`;
        })
        .join("")
    : `<div class="fateMuted">${t("No skills")}</div>`;

  const featsHtml = sheet.feats.length
    ? sheet.feats
        .map((feat, index) => {
          const typeOptions = FEAT_TYPES.map(
            opt => `<option value="${opt.id}" ${feat.type === opt.id ? "selected" : ""}>${t(opt.label)}</option>`
          ).join("");
          return `<div class="fateRow">
            <input class="fateFeatName" data-fate-scope="${scope}" data-index="${index}" value="${escapeHtml(feat.name)}" placeholder="${t("Feat / Stunt name")}" />
            <select class="fateFeatType" data-fate-scope="${scope}" data-index="${index}">${typeOptions}</select>
            <input class="fateFeatText" data-fate-scope="${scope}" data-index="${index}" value="${escapeHtml(feat.text)}" placeholder="${t("Effect")}" />
            <button type="button" class="fateRemoveBtn" data-fate-action="remove-feat" data-fate-scope="${scope}" data-index="${index}" data-tip="${t("Remove")}">×</button>
          </div>`;
        })
        .join("")
    : `<div class="fateMuted">${t("No feats")}</div>`;

  const stressBoxesHtml = sheet.stress.boxes.length
    ? sheet.stress.boxes
        .map((boxValue, index) => {
          const filled = Boolean(sheet.stress.filled[index]);
          return `<span class="fateStressItem">
            <button
              type="button"
              class="fateStressBox ${filled ? "filled" : ""}"
              data-fate-action="toggle-stress"
              data-fate-scope="${scope}"
              data-index="${index}"
              aria-pressed="${filled}"
              data-tip="${t("Click to mark/clear stress")}"
            >${boxValue}</button>
            <input
              type="number"
              class="fateStressVal"
              data-fate-scope="${scope}"
              data-index="${index}"
              min="1"
              step="1"
              value="${boxValue}"
              data-tip="${t("Stress box value")}"
            />
            <button type="button" class="fateRemoveBtn" data-fate-action="remove-stress" data-fate-scope="${scope}" data-index="${index}" data-tip="${t("Remove box")}">×</button>
          </span>`;
        })
        .join("")
    : `<span class="fateMuted">${t("No stress boxes")}</span>`;

  const consequencesHtml = sheet.consequences.length
    ? sheet.consequences
        .map(
          (consequence, index) => `<div class="fateRow">
            <input class="fateConsequenceInput fateGrow" data-fate-scope="${scope}" data-index="${index}" value="${escapeHtml(consequence)}" placeholder="${t("Consequence (e.g. Mild -2: …)")}" />
            <button type="button" class="fateRemoveBtn" data-fate-action="remove-consequence" data-fate-scope="${scope}" data-index="${index}" data-tip="${t("Remove")}">×</button>
          </div>`
        )
        .join("")
    : `<div class="fateMuted">${t("No consequences")}</div>`;

  return `<div class="fateBody" data-fate-scope="${scope}">
    <div class="fateSection">
      <div class="fateSectionHead">
        <span>${t("Aspects")}</span>
        <button type="button" data-fate-action="add-aspect" data-fate-scope="${scope}">${t("+ Aspect")}</button>
      </div>
      <div class="fateList">${aspectsHtml}</div>
    </div>
    <div class="fateSection">
      <div class="fateSectionHead">
        <span>${t("Skills")}</span>
        <button type="button" data-fate-action="add-skill-tier" data-fate-scope="${scope}">${t("+ Skill Tier")}</button>
      </div>
      <div class="fateList">${skillsHtml}</div>
    </div>
    <div class="fateSection">
      <div class="fateSectionHead">
        <span>${t("Feats")}</span>
        <button type="button" data-fate-action="add-feat" data-fate-scope="${scope}">${t("+ Feat")}</button>
      </div>
      <div class="fateList">${featsHtml}</div>
    </div>
    <div class="fateSection">
      <div class="fateSectionHead">
        <span>${t("Stress")}</span>
        <button type="button" data-fate-action="add-stress" data-fate-scope="${scope}">${t("+ Box")}</button>
      </div>
      <div class="fateStressTrack">${stressBoxesHtml}</div>
    </div>
    <div class="fateSection">
      <div class="fateSectionHead">
        <span>${t("Consequences")}</span>
        <button type="button" data-fate-action="add-consequence" data-fate-scope="${scope}">${t("+ Consequence")}</button>
      </div>
      <div class="fateList">${consequencesHtml}</div>
    </div>
    <div class="fateSection">
      <div class="fateSectionHead"><span>${t("Description")}</span></div>
      <textarea class="fateDescription" data-fate-scope="${scope}" placeholder="${t("Description")}">${escapeHtml(sheet.description)}</textarea>
    </div>
  </div>`;
}

export function bindFateSheetEvents(
  root: HTMLElement,
  mutateSheet: (scopeKey: string, apply: (sheet: FateSheet) => void) => void
): void {
  root.addEventListener("click", event => {
    const button = (event.target as HTMLElement).closest<HTMLElement>("[data-fate-action]");
    if (!button) return;
    const action = button.dataset.fateAction;
    const scope = button.dataset.fateScope;
    if (!action || !scope) return;

    if (action === "add-aspect") {
      mutateSheet(scope, sheet => FateSheets.addAspect(sheet));
    } else if (action === "remove-aspect") {
      mutateSheet(scope, sheet => FateSheets.removeAspect(sheet, Number(button.dataset.index)));
    } else if (action === "add-skill-tier") {
      mutateSheet(scope, sheet => {
        FateSheets.addSkillTier(sheet);
      });
    } else if (action === "remove-skill-tier") {
      mutateSheet(scope, sheet => FateSheets.removeSkillTier(sheet, Number(button.dataset.tier)));
    } else if (action === "add-skill") {
      const tier = Number(button.dataset.tier);
      const row = button.closest(".fateSkillRow");
      const input = row?.querySelector<HTMLInputElement>(".fateSkillNew");
      if (!input?.value.trim()) return;
      mutateSheet(scope, sheet => FateSheets.addSkill(sheet, tier, input.value));
    } else if (action === "remove-skill") {
      mutateSheet(scope, sheet =>
        FateSheets.removeSkill(sheet, Number(button.dataset.tier), Number(button.dataset.skill))
      );
    } else if (action === "add-feat") {
      mutateSheet(scope, sheet => {
        FateSheets.addFeat(sheet);
      });
    } else if (action === "remove-feat") {
      mutateSheet(scope, sheet => FateSheets.removeFeat(sheet, Number(button.dataset.index)));
    } else if (action === "toggle-stress") {
      mutateSheet(scope, sheet => FateSheets.toggleStressBox(sheet, Number(button.dataset.index)));
    } else if (action === "add-stress") {
      mutateSheet(scope, sheet => FateSheets.addStressBox(sheet));
    } else if (action === "remove-stress") {
      mutateSheet(scope, sheet => FateSheets.removeStressBox(sheet, Number(button.dataset.index)));
    } else if (action === "add-consequence") {
      mutateSheet(scope, sheet => FateSheets.addConsequence(sheet));
    } else if (action === "remove-consequence") {
      mutateSheet(scope, sheet => FateSheets.removeConsequence(sheet, Number(button.dataset.index)));
    }
  });

  root.addEventListener("change", event => {
    const target = event.target as HTMLElement;
    const scope = target.dataset.fateScope;
    if (!scope) return;

    if (target.classList.contains("fateAspectInput")) {
      const input = target as HTMLInputElement;
      mutateSheet(scope, sheet => FateSheets.setAspect(sheet, Number(input.dataset.index), input.value));
    } else if (target.classList.contains("fateSkillBonus")) {
      const select = target as HTMLSelectElement;
      mutateSheet(scope, sheet =>
        FateSheets.setSkillTierBonus(sheet, Number(select.dataset.tier), Number(select.value))
      );
    } else if (target.classList.contains("fateSkillNew")) {
      const input = target as HTMLInputElement;
      if (!input.value.trim()) return;
      mutateSheet(scope, sheet => FateSheets.addSkill(sheet, Number(input.dataset.tier), input.value));
    } else if (target.classList.contains("fateFeatName")) {
      const input = target as HTMLInputElement;
      mutateSheet(scope, sheet => FateSheets.updateFeat(sheet, Number(input.dataset.index), { name: input.value }));
    } else if (target.classList.contains("fateFeatType")) {
      const select = target as HTMLSelectElement;
      mutateSheet(scope, sheet =>
        FateSheets.updateFeat(sheet, Number(select.dataset.index), { type: select.value as FateFeatType })
      );
    } else if (target.classList.contains("fateFeatText")) {
      const input = target as HTMLInputElement;
      mutateSheet(scope, sheet => FateSheets.updateFeat(sheet, Number(input.dataset.index), { text: input.value }));
    } else if (target.classList.contains("fateStressVal")) {
      const input = target as HTMLInputElement;
      mutateSheet(scope, sheet =>
        FateSheets.setStressBoxValue(sheet, Number(input.dataset.index), input.valueAsNumber)
      );
    } else if (target.classList.contains("fateConsequenceInput")) {
      const input = target as HTMLInputElement;
      mutateSheet(scope, sheet => FateSheets.setConsequence(sheet, Number(input.dataset.index), input.value));
    } else if (target.classList.contains("fateDescription")) {
      const textarea = target as HTMLTextAreaElement;
      mutateSheet(scope, sheet => FateSheets.setDescription(sheet, textarea.value));
    }
  });
}
