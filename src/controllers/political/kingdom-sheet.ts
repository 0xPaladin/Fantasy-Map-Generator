// Kingdom Sheet dialog: a PF2e Kingmaker "character sheet" for a state.
// Overview (identity, abilities/personnel, treasury, income, condition, skills, feats), Territory and Settlements.
// Layout guards mirror burg-organizations-editor.ts; table formation follows the states editor.
// Docs: docs/plans/kingdom-sheet.md, docs/architecture/kingdom-sheet.md

import { Controllers } from "@/controllers";
import {
  ABILITY_LABELS,
  ABILITY_RUINS,
  CHARTERS,
  COMMODITY_LABELS,
  GOVERNMENTS,
  HEARTLANDS,
  KINGDOM_FEATS,
  KINGDOM_SKILLS,
  LEADERSHIP_ROLES,
  SKILL_LABELS,
  TERRAIN_RP_COST
} from "@/data/kingmaker";
import { ACTIVITIES } from "@/data/kingmaker-activities";
import { EVENTS } from "@/data/kingmaker-events";
import { FateSheets } from "@/model/political/fate-sheets";
import {
  type ActivityAttempt,
  type EventResolution,
  type EventResolutionMode,
  Kingdom
} from "@/model/political/kingdom";
import { provinceYield, territoryOf } from "@/model/political/kingdom-seed";
import type { State } from "@/model/political/states-generator";
import type { FateSheet } from "@/types/fate";
import type {
  CharterId,
  Commodity,
  GovernmentId,
  HeartlandId,
  KingdomProvince,
  KingdomSheet as KingdomSheetData,
  KingdomSkill,
  RuinKind
} from "@/types/kingdom";
import { Dialog } from "@/ui/dialog/dialog";
import { bindFateSheetEvents, fateSheetStyle, renderFateSheetBody } from "@/ui/fate-sheet-view";
import { highlightElement } from "@/ui/map/highlight";
import { bindRuleSystemPill, renderRuleSystemPill, ruleSystemPillStyle } from "@/ui/rule-system-pill";
import { tip } from "@/ui/tooltips";
import { escapeHtml } from "@/utils";
import { t } from "@/utils/i18n";
import { ensureEl, findEl } from "@/utils/node-utils";
import { rn } from "@/utils/number-utils";

const DIALOG_ID = "kingdomSheetDialog";
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "territory", label: "Territory" },
  { id: "settlements", label: "Settlements" },
  { id: "turn", label: "Turn" },
  { id: "events", label: "Events" }
] as const;
type TabId = (typeof TABS)[number]["id"];

let currentStateId: number | null = null;
let activeTab: TabId = "overview";

interface ActivityRunner {
  activityId: string;
  skill?: KingdomSkill;
  provinceId?: string;
  commodity?: Commodity;
}
let runner: ActivityRunner | null = null;
let runnerResult: ActivityAttempt | null = null;
let runnerError: string | null = null;
let lastResolution: EventResolution | null = null;

const REGION_TARGET_ACTIVITIES = new Set([
  "clearHex",
  "establishFarmland",
  "establishWorkSite",
  "fortifyHex",
  "buildRoads",
  "irrigation"
]);
let cleanupRulePill: (() => void) | undefined;

function isFateMode(): boolean {
  return FateSheets.getRuleSystem() === "fate";
}

export const KingdomSheet = { open };

function open(stateId: number): void {
  if (options.app.mode) return;
  const state = pack.states[stateId];
  if (!stateId || !state || state.removed) return;
  currentStateId = stateId;
  activeTab = "overview";
  runner = null;
  runnerResult = null;
  runnerError = null;
  lastResolution = null;
  Dialog.destroy(DIALOG_ID);
  ensureEl("dialogs").insertAdjacentHTML("beforeend", shell(state));
  Dialog.open(DIALOG_ID, {
    title: t("Kingdom Sheet — {{state}}", { state: state.name }),
    width: "66em",
    resizable: true,
    position: { my: "center center", at: "center center", of: "svg" },
    onClose: close
  });
  const root = ensureEl(DIALOG_ID);
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  root.addEventListener("mouseover", onProvinceHover);
  root.addEventListener("mouseout", onProvinceOut);
  cleanupRulePill = bindRuleSystemPill(root, () => {
    syncStatesEditorIcons();
    render();
  });
  bindFateSheetEvents(root, (_scope, apply) => {
    if (currentStateId === null) return;
    FateSheets.withKingdom(currentStateId, apply);
    render();
  });
  render();
}

function close(): void {
  clearProvinceHighlight();
  cleanupRulePill?.();
  cleanupRulePill = undefined;
  Dialog.destroy(DIALOG_ID);
  currentStateId = null;
}

function currentState(): State {
  return pack.states[currentStateId!];
}

function currentSheet(): KingdomSheetData | undefined {
  return Kingdom.get(currentStateId!);
}

function onProvinceHover(event: MouseEvent): void {
  if (options.app.mode) return;
  const row = (event.target as HTMLElement).closest<HTMLElement>("[data-province-id]");
  if (!row) return;
  const previous = (event.relatedTarget as HTMLElement | null)?.closest<HTMLElement>("[data-province-id]");
  if (previous === row) return;
  const provinceId = Number(row.dataset.provinceId);
  if (!provinceId) return;
  clearProvinceHighlight();
  highlightElement(document.querySelector(`#provs #province${provinceId}`));
}

function onProvinceOut(event: MouseEvent): void {
  const row = (event.target as HTMLElement).closest<HTMLElement>("[data-province-id]");
  if (!row) return;
  const next = (event.relatedTarget as HTMLElement | null)?.closest<HTMLElement>("[data-province-id]");
  if (next === row) return;
  clearProvinceHighlight();
}

function clearProvinceHighlight(): void {
  document.querySelectorAll("#debug .highlighted, #debug .highlight").forEach(element => {
    element.remove();
  });
}

function onClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  const tab = target.closest<HTMLElement>(".tabBtn");
  if (tab?.dataset.tab) {
    activeTab = tab.dataset.tab as TabId;
    render();
    return;
  }
  const settlementId = target.closest<HTMLElement>("[data-settlement]")?.dataset.settlement;
  if (settlementId) {
    void Controllers.SettlementEditor.open(Number(settlementId), () => render());
    return;
  }
  const removeImprovement = target.closest<HTMLElement>("[data-remove-improvement]");
  if (removeImprovement) {
    Kingdom.removeProvinceImprovement(
      currentStateId!,
      removeImprovement.dataset.improvementProvince!,
      removeImprovement.dataset.removeImprovement!
    );
    render();
    return;
  }
  if (target.closest("#fateKingdomCreate")) {
    const nameInput = ensureEl(DIALOG_ID).querySelector<HTMLInputElement>("#fateKingdomCreateName");
    FateSheets.createKingdom(currentStateId!, nameInput?.value);
    syncStatesEditorIcons();
    render();
    return;
  }
  if (target.closest("#fateKingdomRemove")) {
    Dialog.confirm({
      title: t("Remove FATE kingdom sheet"),
      message: t("The FATE kingdom sheet will be removed. The map itself is not changed."),
      confirm: t("Remove"),
      onConfirm: () => {
        FateSheets.removeKingdom(currentStateId!);
        syncStatesEditorIcons();
        render();
      }
    });
    return;
  }
  if (target.closest("#kingdomSheetCreate")) {
    createSheet();
    syncStatesEditorIcons();
    return;
  }
  if (target.closest("#kingdomSheetSync")) {
    Kingdom.syncFromMap(currentStateId!);
    render();
    return;
  }
  if (target.closest("#kingdomSheetRemove")) {
    Dialog.confirm({
      title: t("Remove kingdom sheet"),
      message: t("The kingdom sheet and its history will be removed. The map itself is not changed."),
      confirm: t("Remove"),
      onConfirm: () => {
        Kingdom.remove(currentStateId!);
        syncStatesEditorIcons();
        close();
      }
    });
    return;
  }
  const featRemove = target.closest<HTMLElement>("[data-feat-remove]");
  if (featRemove?.dataset.featRemove) {
    Kingdom.removeFeat(currentSheet()!, featRemove.dataset.featRemove);
    render();
    return;
  }
  const turnAction = target.closest<HTMLElement>("[data-turn]")?.dataset.turn;
  if (turnAction) {
    handleTurnAction(turnAction);
    return;
  }
  const resolveId = target.closest<HTMLElement>("[data-event-resolve]")?.dataset.eventResolve;
  if (resolveId) {
    const mode =
      (ensureEl(DIALOG_ID).querySelector<HTMLSelectElement>(`#ksEventMode-${resolveId}`)?.value as
        | EventResolutionMode
        | undefined) ?? "random";
    const resolution = Kingdom.resolveEvent(currentStateId!, resolveId, mode);
    if (typeof resolution === "string") tip(resolution, undefined, undefined, 3000);
    else lastResolution = resolution;
    render();
    return;
  }
  const endId = target.closest<HTMLElement>("[data-event-end]")?.dataset.eventEnd;
  if (endId) {
    Kingdom.endActiveEvent(currentStateId!, endId);
    render();
    return;
  }
  if (target.closest("[data-event-roll]")) {
    const error = Kingdom.triggerEvent(currentStateId!);
    if (error) tip(error, undefined, undefined, 3000);
    lastResolution = null;
    render();
    return;
  }
  if (target.closest("[data-event-trigger]")) {
    const pick = ensureEl(DIALOG_ID).querySelector<HTMLSelectElement>("#ksEventPick");
    if (pick?.value) {
      const error = Kingdom.triggerEvent(currentStateId!, pick.value);
      if (error) tip(error, undefined, undefined, 3000);
      lastResolution = null;
      render();
    }
    return;
  }
  const activityButton = target.closest<HTMLElement>("[data-activity]");
  if (activityButton?.dataset.activity) {
    runner = { activityId: activityButton.dataset.activity };
    runnerResult = null;
    runnerError = null;
    render();
    return;
  }
  if (target.closest("#kingdomSheetFeatAdd")) {
    const select = ensureEl(DIALOG_ID).querySelector<HTMLSelectElement>("#kingdomSheetFeatSelect");
    if (!select?.value) return;
    const error = Kingdom.addFeat(currentSheet()!, select.value);
    if (error) tip(error, undefined, undefined, 3000);
    render();
  }
}

function handleTurnAction(action: string): void {
  const stateId = currentStateId!;
  let error: string | null = null;
  switch (action) {
    case "xp": {
      const result = Kingdom.applyTurnXp(stateId);
      error = typeof result === "string" ? result : null;
      break;
    }
    case "nextTurn":
      Kingdom.endTurn(stateId);
      break;
    case "runnerRoll":
      rollActivity();
      break;
    case "runnerClose":
      runner = null;
      runnerResult = null;
      runnerError = null;
      break;
  }
  if (error) tip(error, undefined, undefined, 3000);
  render();
}

function rollActivity(): void {
  if (!runner) return;
  const result = Kingdom.attemptActivity(currentStateId!, runner.activityId, {
    skill: runner.skill,
    provinceId: runner.provinceId,
    commodity: runner.commodity
  });
  if (typeof result === "string") {
    runnerError = result;
    runnerResult = null;
  } else {
    runnerResult = result;
    runnerError = null;
  }
}

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  const stateId = currentStateId!;
  if (target.dataset.provinceImprovement && target.value) {
    const error = Kingdom.addProvinceImprovement(stateId, target.dataset.provinceImprovement, target.value);
    if (error) tip(error, undefined, undefined, 3000);
    render();
    return;
  }
  if (target.id === "fateKingdomName") {
    const value = target.value.trim();
    if (!value) return;
    FateSheets.withKingdom(stateId, sheet => FateSheets.setName(sheet, value));
    syncStatesEditorIcons();
    render();
    return;
  }
  if (target.classList.contains("ksNumberInput")) {
    const value = Number(target.value);
    const field = target.dataset.field;
    if (field === "rp") Kingdom.setRp(stateId, value);
    else if (field === "commodity") Kingdom.setCommodity(stateId, target.dataset.commodity as Commodity, value);
    else if (field === "unrest") Kingdom.setUnrest(stateId, value);
    else if (field === "fame") Kingdom.setFame(stateId, value);
    else if (field === "ruinPoints") Kingdom.setRuin(stateId, target.dataset.ruin as RuinKind, { points: value });
    else if (field === "ruinPenalty") Kingdom.setRuin(stateId, target.dataset.ruin as RuinKind, { penalty: value });
    render();
    return;
  }
  if (target.classList.contains("ksIdentitySelect")) {
    const kind = target.dataset.kind as "charter" | "government" | "heartland" | "fameInfamy";
    Kingdom.setIdentity(stateId, { [kind]: target.value });
    render();
    return;
  }
  if (target.classList.contains("ksRankSelect")) {
    const skill = target.dataset.skill as KingdomSkill;
    const sheet = currentSheet()!;
    const error = Kingdom.setSkillRank(sheet, skill, target.value);
    if (error) {
      tip(error, undefined, undefined, 3000);
      target.value = sheet.proficiencies[skill] ?? "untrained";
      return;
    }
    render();
    return;
  }
  if (target.dataset.runner && runner) {
    if (target.dataset.runner === "skill") runner.skill = target.value as KingdomSkill;
    else if (target.dataset.runner === "province") runner.provinceId = target.value;
    else if (target.dataset.runner === "commodity") runner.commodity = target.value as Commodity;
    render();
  }
}

function createSheet(): void {
  const root = ensureEl(DIALOG_ID);
  const name = root.querySelector<HTMLInputElement>("#kingdomSheetName")?.value.trim();
  const overrides: Partial<Pick<KingdomSheetData, "name">> = {};
  if (name) overrides.name = name;
  Kingdom.create(currentStateId!, overrides); // charter, government, heartland and reputation seed from the map
  activeTab = "overview";
  render();
}

function shell(state: State): string {
  return `<div id="${DIALOG_ID}" class="dialog" data-state-id="${state.i}">
    <style>
      #${DIALOG_ID} { width: 0; min-width: 100%; max-width: 100%; overflow-x: hidden; background-color: var(--bg-dialogs, #fafafa); box-sizing: border-box; }
      #${DIALOG_ID} > div { width: auto; }
      #${DIALOG_ID} .ksHeader { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.3em 0.9em; justify-content: space-between; width: 100%; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; }
      #${DIALOG_ID} .ksTitle { display: flex; align-items: baseline; gap: 0.5em; min-width: 0; }
      #${DIALOG_ID} .ksName { color: #000; font-weight: 700; font-size: 1.15em; white-space: nowrap; }
      #${DIALOG_ID} .ksFullName { opacity: 0.75; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #${DIALOG_ID} .ksBadges { display: flex; flex-wrap: wrap; gap: 0.35em; justify-content: flex-end; }
      #${DIALOG_ID} .ksBadge { border: 1px solid #d4d4d4; border-radius: 1em; padding: 0 0.55em; background: #f7f7f7; font-size: 0.88em; white-space: nowrap; }
      #${DIALOG_ID} .ksBadge.warn { color: #8a5a00; border-color: #ffcc80; background: #fff3e0; }
      #${DIALOG_ID} .ksChips { display: flex; flex-wrap: wrap; gap: 2px; margin-bottom: 2px; }
      #${DIALOG_ID} .ksChip { display: inline-flex; align-items: center; gap: 0.2em; border: 1px solid #d4d4d4; border-radius: 1em; padding: 0 0.45em; background: #f7f7f7; font-size: 0.82em; white-space: nowrap; }
      #${DIALOG_ID} .ksChip button { border: 0; background: none; padding: 0; margin: 0; cursor: pointer; color: #b71c1c; font-weight: bold; }
      #${DIALOG_ID} .ksImprovementSelect { width: 100%; max-width: 14em; }
      #${DIALOG_ID} .dialogTabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 6px 0; }
      #${DIALOG_ID} .tabBtn { border: 1px solid #d4d4d4; background: #f7f7f7; padding: 2px 9px; cursor: pointer; }
      #${DIALOG_ID} .tabBtn.active { background: #e3e3e3; font-weight: bold; }
      #${DIALOG_ID} .ksPanels { width: auto; overflow-y: auto; overflow-x: hidden; max-height: calc(85vh - 12em); min-height: 0; padding-right: 0.25em; scrollbar-gutter: stable; box-sizing: border-box; }
      #${DIALOG_ID} .ksIdentity { display: flex; flex-wrap: wrap; gap: 0.5em 1.4em; justify-content: space-between; width: 100%; margin: 0.45em 0; }
      #${DIALOG_ID} .ksIdentity label { display: flex; flex-direction: column; gap: 2px; font-size: 0.85em; min-width: 0; flex: 1 1 10em; max-width: 16em; }
      #${DIALOG_ID} .ksIdentity select { width: 100%; max-width: 100%; min-width: 0; }
      #${DIALOG_ID} .ksTopRow { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5em 1.5em; width: 100%; margin: 0.1em 0 0.5em; }
      #${DIALOG_ID} .ksTopRow label { display: flex; align-items: center; gap: 0.4em; font-size: 0.9em; }
      #${DIALOG_ID} .ksGrid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 8px; margin-top: 8px; width: 100%; }
      #${DIALOG_ID} .ksCard { border: 1px solid #d4d4d4; border-radius: 4px; padding: 6px 8px; background: #fff; overflow: hidden; min-width: 0; box-sizing: border-box; }
      #${DIALOG_ID} .ksCardTitle { font-weight: bold; margin-bottom: 3px; }
      #${DIALOG_ID} .ksTable { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; margin: 0.3em 0; }
      #${DIALOG_ID} .ksTable th { text-align: left; font-size: 0.82em; font-weight: 600; opacity: 0.8; padding: 0 0.3em; line-height: 1.7em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #${DIALOG_ID} .ksTable tbody tr { background-image: linear-gradient(to right, #fafafa80 0%, #f0f0f080 50%, #c8c8c880 100%); }
      #${DIALOG_ID} .ksTable tbody tr:hover { background-image: linear-gradient(to right, #dedede 100%, #f2f2f2 50%, #fcfcfc 0%); }
      #${DIALOG_ID} .ksTable td { border-top: 1px solid #d4d4d4; padding: 0 0.3em; font-size: 0.9em; line-height: 1.6em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #${DIALOG_ID} .ksTable tbody tr:last-child td { border-bottom: 1px solid #d4d4d4; }
      #${DIALOG_ID} .ksTable td.ksWrap, #${DIALOG_ID} .ksTable th.ksWrap { white-space: normal; }
      #${DIALOG_ID} .ksTable select { width: 100%; max-width: none; min-width: 0; appearance: none; border: 0; background: none; padding: 0; margin: 0; font: inherit; line-height: inherit; color: inherit; cursor: pointer; }
      #${DIALOG_ID} .ksNumber { width: 5em; max-width: 100%; text-align: right; }
      #${DIALOG_ID} .ksTable input.ksNumber { width: 4em; max-width: 100%; text-align: right; }
      #${DIALOG_ID} .ksTable input.ksNumber[data-field="rp"] { width: 5.5em; }
      #${DIALOG_ID} .ksMuted { opacity: 0.7; font-size: 0.9em; }
      #${DIALOG_ID} .ksEmpty { font-style: italic; opacity: 0.7; margin: 6px 0; }
      #${DIALOG_ID} .ksFeatAdd { display: flex; gap: 0.4em; align-items: center; margin-top: 4px; }
      #${DIALOG_ID} .ksFeatAdd select { flex: 1 1 auto; min-width: 0; }
      #${DIALOG_ID} .ksRemove { border: 0; background: none; cursor: pointer; color: #b71c1c; padding: 0 0.25em; font-weight: bold; }
      #${DIALOG_ID} .ksFooter { display: flex; gap: 0.5em; justify-content: flex-end; margin-top: 8px; }
      #${DIALOG_ID} .ksTurnHead { display: flex; align-items: center; justify-content: space-between; gap: 1em; margin-bottom: 0.4em; }
      #${DIALOG_ID} .ksPhases { display: flex; flex-wrap: wrap; gap: 0.3em; }
      #${DIALOG_ID} .ksPhase { border: 1px solid #d4d4d4; border-radius: 1em; padding: 0 0.6em; font-size: 0.85em; background: #f7f7f7; }
      #${DIALOG_ID} .ksPhase.active { background: #e3e3e3; font-weight: bold; }
      #${DIALOG_ID} .ksButtons { display: flex; flex-wrap: wrap; gap: 0.4em; align-items: center; margin: 0.3em 0; }
      #${DIALOG_ID} .ksButtons label { display: flex; align-items: center; gap: 0.3em; font-size: 0.9em; }
      #${DIALOG_ID} .ksOutcome { border-left: 3px solid #9e9e9e; padding: 3px 8px; margin: 5px 0; background: #fafafa; font-size: 0.9em; }
      #${DIALOG_ID} .ksDetails summary { cursor: pointer; font-weight: bold; }
      #${DIALOG_ID} .ksGuide { margin: 4px 0 0 1.2em; padding: 0; }
      #${DIALOG_ID} .ksGuide li { margin: 0.2em 0; }
      #${DIALOG_ID} .ksLogLine { font-size: 0.88em; line-height: 1.5em; border-bottom: 1px solid #eee; }
      #${DIALOG_ID} .ksFoundBar { display: flex; align-items: flex-end; justify-content: space-between; gap: 1em; width: 100%; border: 1px solid #d4d4d4; border-radius: 4px; background: #fafafa; padding: 6px 10px; box-sizing: border-box; }
      #${DIALOG_ID} .ksFoundBar label { display: flex; flex-direction: column; gap: 2px; font-size: 0.85em; }
      #${DIALOG_ID} .ksFoundBar input { min-width: 18em; }
      ${ruleSystemPillStyle(`#${DIALOG_ID}`)}
      ${fateSheetStyle(`#${DIALOG_ID}`)}
    </style>
    <div id="ksHeader"></div>
    <div class="dialogTabs">
      ${TABS.map(tab => `<button type="button" class="tabBtn" data-tab="${tab.id}">${t(tab.label)}</button>`).join("")}
    </div>
    <div class="ksPanels"><div id="ksBody"></div></div>
    <div id="ksFooter" class="ksFooter"></div>
  </div>`;
}

function render(): void {
  const state = currentState();
  const root = ensureEl(DIALOG_ID);
  clearProvinceHighlight();
  const tabs = root.querySelector<HTMLElement>(".dialogTabs")!;
  if (isFateMode()) {
    const fateSheet = FateSheets.getKingdom(currentStateId!);
    renderFateHeader(fateSheet, state);
    tabs.style.display = "none";
    ensureEl("ksBody").innerHTML = fateSheet ? renderFateKingdomCard(fateSheet) : renderFateCreation(state);
    ensureEl("ksFooter").innerHTML = fateSheet
      ? `<button id="fateKingdomRemove" data-tip="${t("Remove the FATE kingdom sheet from this state")}">${t("Remove sheet")}</button>`
      : "";
    return;
  }

  const sheet = currentSheet();
  renderHeader(sheet, state);
  tabs.style.display = sheet ? "" : "none";
  tabs.querySelectorAll<HTMLElement>(".tabBtn").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === activeTab);
  });
  ensureEl("ksBody").innerHTML = sheet ? renderTab(sheet, state) : renderCreation(state);
  ensureEl("ksFooter").innerHTML = sheet
    ? `<button id="kingdomSheetSync" data-tip="${t("Re-derive territory and relations from the map")}">${t("Sync from map")}</button>
       <button id="kingdomSheetRemove" data-tip="${t("Remove the kingdom sheet from this state")}">${t("Remove sheet")}</button>`
    : "";
}

function renderFateHeader(sheet: FateSheet | undefined, state: State): void {
  ensureEl("ksHeader").innerHTML = `<div class="ksHeader">
    <div class="ksTitle">
      <span class="ksName">${escapeHtml(sheet?.name ?? state.name)}</span>
      <span class="ksFullName">${escapeHtml(state.fullName || "")}</span>
    </div>
    <div class="ksBadges">${renderRuleSystemPill("fate")}</div>
  </div>`;
}

function renderFateCreation(state: State): string {
  return `<div class="ksFoundBar">
    <label>${t("Kingdom name")}<input id="fateKingdomCreateName" value="${escapeHtml(state.name)}" /></label>
    <button id="fateKingdomCreate" type="button">${t("Create FATE Sheet")}</button>
  </div>`;
}

function renderFateKingdomCard(sheet: FateSheet): string {
  return `<div class="ksCard">
    <div class="ksCardTitle" style="display: flex; align-items: center; gap: 0.5em">
      <label style="display: flex; align-items: center; gap: 0.4em; flex: 1 1 auto">
        ${t("Name")}:
        <input id="fateKingdomName" value="${escapeHtml(sheet.name)}" style="flex: 1 1 auto; font-weight: 700" />
      </label>
    </div>
    ${renderFateSheetBody("kingdom", sheet)}
  </div>`;
}

function syncStatesEditorIcons(): void {
  const body = findEl("statesBodySection");
  if (!body) return;
  const isFate = isFateMode();
  body.querySelectorAll<HTMLElement>(".states[data-id]").forEach(row => {
    const stateId = Number(row.dataset.id);
    const s = pack.states?.[stateId];
    if (!stateId || !s) return;
    const pencil = row.querySelector<HTMLElement>('span[data-col="kingdom"].icon-pencil');
    if (!pencil) return;
    const hasSheet = isFate ? Boolean(s.fateKingdom) : Boolean(s.kingdom);
    pencil.classList.toggle("inactive", !hasSheet);
    pencil.dataset.tip = isFate
      ? s.fateKingdom
        ? t("Edit kingdom sheet (FATE): {{name}}", { name: s.fateKingdom.name })
        : t("Create kingdom sheet (FATE)")
      : s.kingdom
        ? t("Edit kingdom sheet: {{name}}", { name: s.kingdom.name })
        : t("Create kingdom sheet (Pathfinder 2e Kingmaker)");
  });
}

function renderHeader(sheet: KingdomSheetData | undefined, state: State): void {
  const badges = sheet
    ? [
        t("Level {{level}}", { level: sheet.level }),
        t("XP {{xp}}", { xp: sheet.xp }),
        t("Size {{size}} ({{nation}})", { size: Kingdom.size(state.i), nation: Kingdom.tier(state.i).nation }),
        t("Control DC {{dc}}", { dc: Kingdom.controlDc(state.i) }),
        sheet.unrest >= 10
          ? `<span class="ksBadge warn">${t("Unrest {{unrest}}", { unrest: sheet.unrest })}</span>`
          : t("Unrest {{unrest}}", { unrest: sheet.unrest })
      ]
    : [t("No kingdom sheet")];
  ensureEl("ksHeader").innerHTML = `<div class="ksHeader">
    <div class="ksTitle">
      <span class="ksName">${escapeHtml(sheet?.name ?? state.name)}</span>
      <span class="ksFullName">${escapeHtml(state.fullName || "")}</span>
    </div>
    <div class="ksBadges">${badges.map(badge => `<span class="ksBadge">${badge}</span>`).join("")}${renderRuleSystemPill("pathfinder")}</div>
  </div>`;
}

// --- creation ---

function renderCreation(state: State): string {
  const { sheet: suggestion } = Kingdom.suggest(state.i);
  return `<div>
    <div class="ksFoundBar">
      <label>${t("Kingdom name")}<input id="kingdomSheetName" value="${escapeHtml(suggestion.name ?? state.name)}" /></label>
      <button id="kingdomSheetCreate">${t("Found Kingdom")}</button>
    </div>
    <p class="ksMuted">${t("The kingdom is founded from the map's suggestions — charter, government, heartland and abilities can be adjusted in the Overview tab.")}</p>
  </div>`;
}

// --- tabs ---

function renderTab(sheet: KingdomSheetData, state: State): string {
  switch (activeTab) {
    case "overview":
      return renderOverview(sheet, state);
    case "territory":
      return renderTerritory(sheet, state);
    case "settlements":
      return renderSettlements(sheet, state);
    case "turn":
      return renderTurn(sheet, state);
    case "events":
      return renderEvents(sheet, state);
  }
}

function renderOverview(sheet: KingdomSheetData, state: State): string {
  const stateId = state.i;
  const identitySelect = (
    kind: "charter" | "government" | "heartland" | "fameInfamy",
    label: string,
    options: [string, string][],
    selected: string
  ): string =>
    `<label>${t(label)}<select class="ksIdentitySelect" data-kind="${kind}">${options
      .map(([value, text]) => `<option value="${value}" ${value === selected ? "selected" : ""}>${text}</option>`)
      .join("")}</select></label>`;

  const identity = `<div class="ksIdentity">
    ${identitySelect(
      "charter",
      "Charter",
      (Object.keys(CHARTERS) as CharterId[]).map(id => [id, CHARTERS[id].name]),
      sheet.charter ?? "open"
    )}
    ${identitySelect(
      "government",
      "Government",
      (Object.keys(GOVERNMENTS) as GovernmentId[]).map(id => [id, GOVERNMENTS[id].name]),
      sheet.government ?? "feudalism"
    )}
    ${identitySelect(
      "heartland",
      "Heartland",
      (Object.keys(HEARTLANDS) as HeartlandId[]).map(id => [id, HEARTLANDS[id].name]),
      sheet.heartland ?? "plain"
    )}
    ${identitySelect(
      "fameInfamy",
      "Reputation",
      [
        ["fame", t("Fame")],
        ["infamy", t("Infamy")]
      ],
      sheet.fameInfamy
    )}
  </div>`;

  const unrestPenalty =
    sheet.unrest >= 15 ? 4 : sheet.unrest >= 10 ? 3 : sheet.unrest >= 5 ? 2 : sheet.unrest >= 1 ? 1 : 0;
  const topRow = `<div class="ksTopRow">
    <label>${t("Unrest")}
      <input class="ksNumber ksNumberInput" data-field="unrest" type="number" min="0" step="1" value="${sheet.unrest}" />
      <span class="ksMuted">${t("status −{{penalty}} on kingdom checks", { penalty: unrestPenalty })}</span>
    </label>
    <label>${sheet.fameInfamy === "fame" ? t("Fame") : t("Infamy")}
      <input class="ksNumber ksNumberInput" data-field="fame" type="number" min="0" max="3" step="1" value="${sheet.famePoints}" />
      <span class="ksMuted">/ 3 — ${t("rerolls and staving off anarchy")}</span>
    </label>
  </div>`;

  const abilityRows = (Object.keys(ABILITY_LABELS) as (keyof typeof ABILITY_LABELS)[])
    .map(ability => {
      const kind = ABILITY_RUINS[ability];
      const ruin = sheet.ruins[kind];
      const score = sheet.abilities[ability];
      const ruinLabel = kind[0].toUpperCase() + kind.slice(1);
      return `<tr>
        <td>${t(ABILITY_LABELS[ability])}</td>
        <td>${score}</td>
        <td>${score >= 10 ? "+" : ""}${Math.floor((score - 10) / 2)}</td>
        <td>${ruinLabel}</td>
        <td><input class="ksNumber ksNumberInput" data-field="ruinPoints" data-ruin="${kind}" type="number" min="0" step="1" value="${ruin.points}" /></td>
        <td class="ksMuted">/ ${ruin.threshold}</td>
        <td><input class="ksNumber ksNumberInput" data-field="ruinPenalty" data-ruin="${kind}" type="number" min="0" step="1" value="${ruin.penalty}" /></td>
      </tr>`;
    })
    .join("");

  const personnel = (Object.keys(LEADERSHIP_ROLES) as (keyof typeof LEADERSHIP_ROLES)[])
    .map(role => {
      const leader = sheet.leaders[role];
      const roleDef = LEADERSHIP_ROLES[role];
      return `<tr><td>${roleDef.name}</td><td>${t(ABILITY_LABELS[roleDef.ability])}</td><td>${
        leader?.invested ? "✓" : "—"
      }</td><td>${escapeHtml(leader?.name || "—")}</td></tr>`;
    })
    .join("");

  const income = Kingdom.income(stateId);
  const commodityRows = (Object.keys(COMMODITY_LABELS) as Commodity[])
    .map(commodity => {
      const entry = income.commodities[commodity];
      return `<tr>
        <td>${t(COMMODITY_LABELS[commodity])}</td>
        <td>${entry.perTurn}</td>
        <td class="ksMuted">${entry.potential}</td>
        <td><input class="ksNumber ksNumberInput" data-field="commodity" data-commodity="${commodity}" type="number" min="0" step="1" value="${sheet.commodities[commodity]}" /></td>
        <td class="ksMuted">${entry.storage}</td>
      </tr>`;
    })
    .join("");
  const consumptionAfterFarmland = Math.max(0, income.consumption - income.foodOffset);
  const incomeCard = `<div class="ksCard">
    <div class="ksCardTitle">${t("Income per turn")}</div>
    <table class="ksTable">
      <colgroup><col style="width: 28%" /><col style="width: 20%" /><col style="width: 20%" /><col style="width: 20%" /><col style="width: 12%" /></colgroup>
      <thead><tr><th>${t("Resource")}</th><th>${t("Per turn")}</th><th>${t("Potential")}</th><th>${t("Stock")}</th><th>${t("Storage")}</th></tr></thead>
      <tbody>
        <tr>
          <td>${t("Resource Points")}</td>
          <td>${rn(income.rp.expected, 1)}</td>
          <td class="ksMuted">${income.rp.count}×${income.rp.die}</td>
          <td><input class="ksNumber ksNumberInput" data-field="rp" type="number" min="0" step="1" value="${sheet.rp}" /></td>
          <td class="ksMuted">—</td>
        </tr>
        ${commodityRows}
      </tbody>
    </table>
    <p class="ksMuted">${t(
      "Potential counts every province deposit (×2 only for the province's Resource commodity); per turn counts Work Sites (1, or 2 on a Resource). Farmland offsets 1 Consumption per settlement in its province (minimum 1). Consumption: {{consumption}} → {{after}} after Farmland ({{offset}} offset).",
      {
        consumption: income.consumption,
        after: consumptionAfterFarmland,
        offset: income.foodOffset
      }
    )}</p>
  </div>`;

  const skills = (Object.keys(KINGDOM_SKILLS) as KingdomSkill[])
    .map(skill => {
      const rank = sheet.proficiencies[skill];
      const mod = Kingdom.skillModifier(sheet, skill);
      return `<tr>
        <td>${t(SKILL_LABELS[skill])}</td>
        <td>${t(ABILITY_LABELS[KINGDOM_SKILLS[skill].ability])}</td>
        <td><select class="ksRankSelect" data-skill="${skill}">
          <option value="untrained" ${rank ? "" : "selected"}>${t("Untrained")}</option>
          <option value="trained" ${rank ? "selected" : ""}>${t("Trained")}</option>
        </select></td>
        <td>${mod >= 0 ? "+" : ""}${mod}</td>
      </tr>`;
    })
    .join("");

  const featRows = sheet.feats
    .map(featId => {
      const feat = KINGDOM_FEATS.find(candidate => candidate.id === featId);
      const name = feat?.name ?? featId;
      const info = feat
        ? `${t("Level {{level}}", { level: feat.level })}${feat.prerequisites !== "—" ? ` · ${feat.prerequisites}` : ""} — ${feat.text}`
        : featId;
      return `<tr><td>${escapeHtml(name)}</td><td class="ksWrap">${escapeHtml(info)}</td><td><button type="button" class="ksRemove" data-feat-remove="${featId}" data-tip="${t(
        "Remove feat"
      )}">✕</button></td></tr>`;
    })
    .join("");
  const repeatable = new Set(["kingdomAssurance", "skillTraining"]);
  const available = KINGDOM_FEATS.filter(
    feat => (repeatable.has(feat.id) || !sheet.feats.includes(feat.id)) && feat.level <= sheet.level
  );
  const featAdd = available.length
    ? `<div class="ksFeatAdd">
        <select id="kingdomSheetFeatSelect">${available
          .map(
            feat =>
              `<option value="${feat.id}">${escapeHtml(feat.name)} (${t("level {{level}}", { level: feat.level })})</option>`
          )
          .join("")}</select>
        <button id="kingdomSheetFeatAdd">${t("Add")}</button>
      </div>`
    : "";

  return `
    ${identity}
    ${topRow}
    <div class="ksGrid">
      <div class="ksCard">
        <div class="ksCardTitle">${t("Ability scores & Ruins")}</div>
        <table class="ksTable">
          <colgroup><col style="width: 20%" /><col style="width: 9%" /><col style="width: 9%" /><col style="width: 17%" /><col style="width: 14%" /><col style="width: 12%" /><col style="width: 19%" /></colgroup>
          <thead><tr><th>${t("Ability")}</th><th>${t("Score")}</th><th>${t("Mod")}</th><th>${t("Ruin")}</th><th>${t("Points")}</th><th>${t(
            "Threshold"
          )}</th><th>${t("Penalty")}</th></tr></thead>
          <tbody>${abilityRows}</tbody>
        </table>
      </div>
      <div class="ksCard">
        <div class="ksCardTitle">${t("Personnel")}</div>
        <table class="ksTable">
          <colgroup><col style="width: 32%" /><col style="width: 24%" /><col style="width: 16%" /><col style="width: 28%" /></colgroup>
          <thead><tr><th>${t("Role")}</th><th>${t("Key ability")}</th><th>${t("Invested")}</th><th>${t("Leader")}</th></tr></thead>
          <tbody>${personnel}</tbody>
        </table>
      </div>
    </div>
    ${incomeCard}
    <div class="ksCard">
      <div class="ksCardTitle">${t("Kingdom skills")}</div>
      <table class="ksTable">
        <colgroup><col style="width: 32%" /><col style="width: 22%" /><col style="width: 28%" /><col style="width: 18%" /></colgroup>
        <thead><tr><th>${t("Skill")}</th><th>${t("Ability")}</th><th>${t("Rank")}</th><th>${t("Mod")}</th></tr></thead>
        <tbody>${skills}</tbody>
      </table>
    </div>
    <div class="ksCard">
      <div class="ksCardTitle">${t("Kingdom feats")}</div>
      ${
        featRows
          ? `<table class="ksTable">
        <colgroup><col style="width: 22%" /><col style="width: 74%" /><col style="width: 4%" /></colgroup>
        <thead><tr><th>${t("Feat")}</th><th>${t("Info")}</th><th></th></tr></thead>
        <tbody>${featRows}</tbody>
      </table>`
          : `<p class="ksEmpty">${t("No feats taken yet.")}</p>`
      }
      ${featAdd}
    </div>`;
}

function renderTerritory(sheet: KingdomSheetData, state: State): string {
  const stateId = state.i;
  const provinces = territoryOf(stateId);
  const rows = provinces
    .map(province => {
      const stored = sheet.provinces[province.id];
      const terrainRp = TERRAIN_RP_COST[province.terrain];
      const deposits = (province.deposits ?? [])
        .map(deposit => {
          if (deposit.commodity === "food") return `${t("Food")} (${t("farmland")})`;
          const label = t(COMMODITY_LABELS[deposit.commodity as Commodity] ?? deposit.commodity);
          return `${label} ×${provinceYield(province, deposit.commodity)}`;
        })
        .join(", ");
      return `<tr data-province-id="${province.id.split(":")[1]}">
        <td>${escapeHtml(province.name ?? province.id)}</td>
        <td>${province.terrain} <span class="ksMuted">(${t("{{rp}} RP to build", { rp: terrainRp })})</span></td>
        <td>${province.hasRiver ? "≈" : ""}${province.hasLake ? "◉" : ""}</td>
        <td>${province.featureLabel ? t(province.featureLabel) : "—"}</td>
        <td>${province.cleared ? "✓" : t("hostile")}</td>
        <td>${deposits || "—"}</td>
        <td class="ksWrap">${renderProvinceImprovements(province, stored)}</td>
      </tr>`;
    })
    .join("");
  return `<div>
    <h3>${t("Territory — {{count}} provinces", { count: Kingdom.size(stateId) })}</h3>
    <table class="ksTable">
      <colgroup><col style="width: 17%" /><col style="width: 17%" /><col style="width: 7%" /><col style="width: 15%" /><col style="width: 9%" /><col style="width: 17%" /><col style="width: 18%" /></colgroup>
      <thead><tr><th>${t("Province")}</th><th>${t("Terrain")}</th><th>${t("Water")}</th><th>${t("Feature")}</th><th>${t("Cleared")}</th><th>${t(
        "Commodities"
      )}</th><th>${t("Improvements")}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="ksMuted">${t("Hover a province row to highlight it on the map.")}</p>
    <p class="ksMuted">${t("Size tracks the kingdom's provinces: {{size}} ({{nation}})", {
      size: Kingdom.size(stateId),
      nation: Kingdom.tier(stateId).nation
    })}</p>
  </div>`;
}

function improvementLabel(tag: string): string {
  if (tag.startsWith("workSite")) {
    const commodity = tag.includes(":") ? (tag.split(":")[1] as Commodity) : undefined;
    return commodity ? `${t("Work Site")} (${t(COMMODITY_LABELS[commodity])})` : t("Work Site");
  }
  const labels: Record<string, string> = {
    farmland: "Farmland",
    farmlandCandidate: "Farmland candidate",
    roads: "Roads",
    fortified: "Fortified"
  };
  return t(labels[tag] ?? tag);
}

/** Improvement chips with a free add/remove control (the GM may also edit the map itself) */
function renderProvinceImprovements(province: KingdomProvince, stored?: KingdomProvince): string {
  const improvements = stored?.improvements ?? province.improvements;
  const cleared = stored?.cleared ?? province.cleared;
  const hasRiver = stored?.hasRiver ?? province.hasRiver;
  const chip = (tag: string, label: string): string =>
    `<span class="ksChip">${escapeHtml(label)}<button type="button" data-remove-improvement="${tag}" data-improvement-province="${
      province.id
    }" data-tip="${t("Remove")}">×</button></span>`;

  const chips = [
    cleared ? chip("cleared", t("Cleared")) : "",
    hasRiver ? chip("river", t("River")) : "",
    ...improvements.map(tag => chip(tag, improvementLabel(tag)))
  ]
    .filter(Boolean)
    .join("");

  const workSites = ["lumber", "ore", "stone"] as const;
  const options: string[] = [];
  if (!cleared) options.push("cleared");
  if (!hasRiver) options.push("river");
  if (!improvements.includes("farmland") && !improvements.includes("farmlandCandidate")) options.push("farmland");
  if (!improvements.includes("roads")) options.push("roads");
  if (!improvements.includes("fortified")) options.push("fortified");
  for (const commodity of workSites) {
    if (!improvements.some(tag => tag === `workSite:${commodity}`)) options.push(`workSite:${commodity}`);
  }
  const select = `<select class="ksImprovementSelect" data-province-improvement="${province.id}">
    <option value="">${t("Add improvement…")}</option>
    ${options.map(option => `<option value="${option}">${escapeHtml(improvementLabel(option))}</option>`).join("")}
  </select>`;

  return `<div class="ksChips">${chips}</div>${select}`;
}

function renderSettlements(sheet: KingdomSheetData, state: State): string {
  const minLevel: Record<string, number> = { village: 1, town: 3, city: 9, metropolis: 15 };
  const rows = Kingdom.settlementsOf(state.i)
    .map(settlement => {
      const gate = minLevel[settlement.type];
      return `<tr>
        <td>${escapeHtml(settlement.name)}${settlement.capital ? ` ★` : ""}</td>
        <td>${t(settlement.type[0].toUpperCase() + settlement.type.slice(1))}</td>
        <td>${settlement.people.toLocaleString()}</td>
        <td>${settlement.consumption}</td>
        <td class="${sheet.level >= gate ? "" : "ksMuted"}">${t("kingdom level {{min}}", { min: gate })}</td>
        <td><span class="icon-pencil pointer" data-settlement="${settlement.burgId}" data-tip="${t(
          "Edit the settlement: {{name}}",
          { name: settlement.name }
        )}"></span></td>
      </tr>`;
    })
    .join("");
  return `<div>
    <h3>${t("Settlements")}</h3>
    <table class="ksTable">
      <colgroup><col style="width: 27%" /><col style="width: 14%" /><col style="width: 19%" /><col style="width: 14%" /><col style="width: 18%" /><col style="width: 8%" /></colgroup>
      <thead><tr><th>${t("Name")}</th><th>${t("Type")}</th><th>${t("Population")}</th><th>${t("Consumption")}</th><th>${t(
        "Growth gate"
      )}</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="ksMuted">${t(
      "Use the pencil to open the Settlement Editor: Urban Grid, structures, borders and growth. Building is free; costs and checks are informational."
    )}</p>
  </div>`;
}

// --- Turn tab: a guide and a projection, not an enforced state machine ---

function renderTurn(sheet: KingdomSheetData, state: State): string {
  const projection = Kingdom.turnProjection(state.i);
  const percent = Math.round(projection.event.chance * 100);
  const commodityRows = (Object.keys(projection.commodities) as Commodity[])
    .map(commodity => {
      const entry = projection.commodities[commodity];
      return `<tr>
        <td>${t(COMMODITY_LABELS[commodity])}</td>
        <td>${entry.current}</td>
        <td class="ksMuted">+${entry.perTurn}</td>
        <td>${entry.projected} <span class="ksMuted">/ ${entry.storage}</span></td>
      </tr>`;
    })
    .join("");

  const projectionCard = `<div class="ksCard">
    <div class="ksCardTitle">${t("If you take a turn now")}</div>
    <table class="ksTable">
      <colgroup><col style="width: 34%" /><col style="width: 22%" /><col style="width: 22%" /><col style="width: 22%" /></colgroup>
      <thead><tr><th>${t("Resource")}</th><th>${t("Now")}</th><th>${t("Per turn")}</th><th>${t("Projected")}</th></tr></thead>
      <tbody>
        <tr><td>${t("Resource Points")}</td><td>${projection.rp.current}</td><td class="ksMuted">≈ ${Math.round(
          projection.rp.expected
        )} (${projection.rp.count}×${projection.rp.die})</td><td>${Math.round(projection.rp.projected)}</td></tr>
        ${commodityRows}
        <tr><td>${t("Consumption")}</td><td>${projection.consumption.required}</td><td class="ksMuted">${t(
          "Food {{food}}; Farmland −{{offset}}",
          { food: projection.consumption.food, offset: projection.consumption.farmlandOffset }
        )}</td><td>${projection.consumption.foodAfter} ${t("Food left")}</td></tr>
        <tr><td>${t("Unrest")}</td><td>${projection.unrest.current}</td><td class="ksMuted">+${
          projection.unrest.overcrowded
        } ${t("Overcrowded")}</td><td class="${projection.unrest.threshold ? "ksWarn" : ""}">${
          projection.unrest.projected
        }${projection.unrest.threshold ? ` — ${t("Ruin consequence")}` : ""}</td></tr>
        <tr><td>${t("Activities")}</td><td colspan="3" class="ksMuted">${t(
          "{{leadership}} Leadership · {{region}} Region · {{civic}} Civic",
          {
            leadership: projection.activities.leadership,
            region: projection.activities.region,
            civic: projection.activities.civic
          }
        )}</td></tr>
        <tr><td>${t("Event check")}</td><td class="ksMuted">DC ${projection.event.dc}</td><td colspan="2">${t(
          "{{chance}}% chance of an event",
          { chance: percent }
        )}</td></tr>
        <tr><td>${t("XP")}</td><td class="ksMuted">${t("Event +{{xp}}", { xp: projection.xp.event })}</td><td class="ksMuted">${t(
          "Surplus RP {{rp}}",
          { rp: projection.xp.surplusRp }
        )}</td><td>${projection.xp.nextSize ? t("Next size {{at}}: +{{xp}} XP", projection.xp.nextSize) : "—"}</td></tr>
      </tbody>
    </table>
    <div class="ksButtons">
      <button data-turn="xp" ${sheet.turnFlags.xpApplied ? "disabled" : ""}>${t("Apply XP projection")}</button>
      <button data-turn="nextTurn">${t("Advance turn counter")}</button>
    </div>
    <p class="ksMuted">${t(
      "A projection only: no RP, commodities, Unrest or XP are changed until you apply them. Editing the Overview, Territory, Settlements or Events tabs changes the projection."
    )}</p>
  </div>`;

  const guide = `<div class="ksCard">
    <div class="ksCardTitle">${t("Turn guide")}</div>
    <ol class="ksGuide">
      <li><b>${t("Upkeep")}</b> — ${t(
        "check Overcrowded settlements, roll Resource Dice, gather Work Sites and pay Consumption."
      )}</li>
      <li><b>${t("Commerce")}</b> — ${t("collect taxes, trade commodities, review agreements.")}</li>
      <li><b>${t("Activity")}</b> — ${t(
        "run any Leadership, Region or Civic activity below; the limits are suggestions in GM mode."
      )}</li>
      <li><b>${t("Event")}</b> — ${t("use the Events tab to trigger and resolve an event.")}</li>
    </ol>
  </div>`;

  const log = sheet.log
    .slice(-8)
    .map(entry => `<div class="ksLogLine"><span class="ksMuted">T${entry.turn}</span> ${escapeHtml(entry.text)}</div>`)
    .join("");
  return `${projectionCard}
    ${guide}
    <div class="ksCard"><details class="ksDetails"><summary>${t("Activities (GM)")}</summary>${renderActivityPhase(
      state.i
    )}</details></div>
    <div class="ksCard"><div class="ksCardTitle">${t("Turn log")}</div>${log || `<p class="ksEmpty">${t("Nothing yet.")}</p>`}</div>`;
}

function renderActivityPhase(stateId: number): string {
  const counts = Kingdom.activityCounts(stateId);
  const groups = [
    { step: "activity1", title: "Leadership", used: counts.leadership, limit: 3 },
    { step: "activity2", title: "Region", used: counts.region, limit: 3 },
    { step: "activity3", title: "Civic", used: counts.civic, limit: counts.civicLimit }
  ] as const;
  const sections = groups
    .map(group => {
      const activities = ACTIVITIES.filter(activity => activity.step === group.step);
      const buttons = activities
        .map(
          activity =>
            `<button data-activity="${activity.id}" data-tip="${escapeHtml(
              activity.skillNote ?? activity.dc
            )}">${escapeHtml(activity.name)}</button>`
        )
        .join("");
      return `<div class="ksCardTitle" style="margin-top:.4em">${t(group.title)} <span class="ksMuted">${t(
        "suggested {{limit}}; used {{used}}",
        { limit: group.limit, used: group.used }
      )}</span></div><div class="ksButtons">${buttons}</div>`;
    })
    .join("");
  return `<p class="ksMuted">${t(
    "GM mode: there are no activity limits; roll any activity and its outcome effects still apply."
  )}</p>${sections}${runner ? renderRunner(stateId) : ""}`;
}

function renderRunner(stateId: number): string {
  const activity = ACTIVITIES.find(candidate => candidate.id === runner!.activityId);
  if (!activity) return "";
  const skillOptions = activity.skills
    .map(
      skill =>
        `<option value="${skill}" ${runner!.skill === skill ? "selected" : ""}>${t(SKILL_LABELS[skill])}</option>`
    )
    .join("");
  const provinces = territoryOf(stateId);
  const needsProvince = REGION_TARGET_ACTIVITIES.has(activity.id);
  const provinceOptions = provinces
    .map(
      province =>
        `<option value="${province.id}" ${runner!.provinceId === province.id ? "selected" : ""}>${escapeHtml(province.name ?? province.id)}</option>`
    )
    .join("");
  const selectedProvince = provinces.find(province => province.id === runner!.provinceId) ?? provinces[0];
  const commodityOptions = (selectedProvince?.deposits ?? [])
    .filter(deposit => deposit.commodity === "lumber" || deposit.commodity === "ore" || deposit.commodity === "stone")
    .map(
      deposit =>
        `<option value="${deposit.commodity}" ${runner!.commodity === deposit.commodity ? "selected" : ""}>${t(
          COMMODITY_LABELS[deposit.commodity as Commodity]
        )}</option>`
    )
    .join("");
  const needsCommodity = activity.id === "establishWorkSite";
  const result = runnerResult
    ? `<div class="ksOutcome"><b>${runnerResult.check.degree.toUpperCase()}</b> — ${runnerResult.check.total} vs ${runnerResult.check.dc}<br/>${escapeHtml(
        runnerResult.text
      )}${
        runnerResult.applied.length
          ? `<br/><span class="ksMuted">${t("Applied: {{list}}", { list: runnerResult.applied.join(", ") })}</span>`
          : ""
      }</div>`
    : "";
  const error = runnerError ? `<div class="ksOutcome ksWarn">${escapeHtml(runnerError)}</div>` : "";
  return `<div class="ksOutcomeWrap">
    <div class="ksCardTitle" style="margin-top:.5em">${escapeHtml(activity.name)}</div>
    <p class="ksMuted">${t("DC: {{dc}}", { dc: activity.dc })}${activity.requirements ? ` · ${escapeHtml(activity.requirements)}` : ""}</p>
    <div class="ksButtons">
      <label>${t("Skill")}<select data-runner="skill">${skillOptions}</select></label>
      ${needsProvince ? `<label>${t("Province")}<select data-runner="province">${provinceOptions}</select></label>` : ""}
      ${needsCommodity ? `<label>${t("Commodity")}<select data-runner="commodity">${commodityOptions}</select></label>` : ""}
      <button data-turn="runnerRoll">${t("Roll")}</button>
      <button data-turn="runnerClose">${t("Close")}</button>
    </div>
    ${error}${result}
  </div>`;
}

// --- Events tab (phase 6) ---

function renderEvents(sheet: KingdomSheetData, state: State): string {
  const currentId = sheet.turnFlags.eventOccurred as string | undefined;
  const current = currentId ? EVENTS.find(event => event.id === currentId) : undefined;
  const dc = current ? Kingdom.controlDc(state.i) + current.modifier : null;
  const modePicker = (id: string): string =>
    `<select id="ksEventMode-${id}"><option value="random">${t("Random roll")}</option><option value="pass">${t(
      "Pass"
    )}</option><option value="fail">${t("Fail")}</option></select>`;
  const currentCard = current
    ? `<div class="ksCard">
        <div class="ksCardTitle">${escapeHtml(current.name)} <span class="ksMuted">(${t("modifier {{mod}}", {
          mod: current.modifier
        })})</span></div>
        <p class="ksMuted">${t("DC {{dc}} · Skill {{skill}} · Leader {{leader}}", {
          dc,
          skill: t(SKILL_LABELS[current.skill]),
          leader: LEADERSHIP_ROLES[current.leader].name
        })}</p>
        <div class="ksButtons">${modePicker(current.id)}<button data-event-resolve="${current.id}">${t(
          "Resolve event"
        )}</button></div>
        <p class="ksMuted">${t("Pass or fail applies the chosen outcome's effects without rolling.")}</p>
        <span class="ksMuted">${t("Critical success")}: ${escapeHtml(current.outcomes.cs)}<br/>
        ${t("Success")}: ${escapeHtml(current.outcomes.s)}<br/>
        ${t("Failure")}: ${escapeHtml(current.outcomes.f)}<br/>
        ${t("Critical failure")}: ${escapeHtml(current.outcomes.cf)}</span>
      </div>`
    : `<div class="ksCard"><div class="ksCardTitle">${t("This turn")}</div><p class="ksEmpty">${t(
        "No event this turn. Trigger one below or roll a random event."
      )}</p></div>`;

  const activeRows = sheet.activeEvents
    .map(entry => {
      const event = EVENTS.find(candidate => candidate.id === entry.id);
      if (!event) return "";
      return `<tr>
        <td>${escapeHtml(event.name)}</td>
        <td>${entry.sinceTurn}</td>
        <td>${t(SKILL_LABELS[event.skill])}</td>
        <td class="ksMuted">${escapeHtml(event.resolution ?? "—")}</td>
        <td>${modePicker(event.id)}<button data-event-resolve="${event.id}">${t(
          "Resolve"
        )}</button> <button data-event-end="${event.id}">${t("End")}</button></td>
      </tr>`;
    })
    .join("");

  const pickerOptions = EVENTS.map(event => `<option value="${event.id}">${escapeHtml(event.name)}</option>`).join("");
  const referenceRows = EVENTS.map(
    event =>
      `<tr><td>${escapeHtml(event.name)}</td><td>${event.modifier >= 0 ? "+" : ""}${event.modifier}</td><td class="ksMuted">${event.traits.join(
        ", "
      )}</td></tr>`
  ).join("");

  return `<div class="ksCard">
      <div class="ksCardTitle">${t("This turn")}</div>
      ${resolutionCard(lastResolution)}
      ${currentCard}
    </div>
    <div class="ksCard">
      <div class="ksCardTitle">${t("Active continuous events")}</div>
      ${
        activeRows
          ? `<table class="ksTable">
        <colgroup><col style="width: 24%" /><col style="width: 8%" /><col style="width: 16%" /><col style="width: 32%" /><col style="width: 20%" /></colgroup>
        <thead><tr><th>${t("Event")}</th><th>${t("Since")}</th><th>${t("Skill")}</th><th>${t("Resolution")}</th><th></th></tr></thead>
        <tbody>${activeRows}</tbody>
      </table>`
          : `<p class="ksEmpty">${t("No continuous events active.")}</p>`
      }
    </div>
    <div class="ksCard">
      <div class="ksCardTitle">${t("Trigger an event (GM)")}</div>
      <div class="ksButtons">
        <select id="ksEventPick">${pickerOptions}</select>
        <button data-event-trigger>${t("Trigger")}</button>
        <button data-event-roll>${t("Roll random")}</button>
      </div>
    </div>
    <div class="ksCard">
      <details class="ksDetails">
        <summary>${t("Event reference")}</summary>
        <table class="ksTable">
          <colgroup><col style="width: 46%" /><col style="width: 12%" /><col style="width: 42%" /></colgroup>
          <thead><tr><th>${t("Event")}</th><th>${t("Mod")}</th><th>${t("Traits")}</th></tr></thead>
          <tbody>${referenceRows}</tbody>
        </table>
      </details>
    </div>`;
}

function resolutionCard(resolution: EventResolution | null): string {
  if (!resolution) return "";
  const mode =
    resolution.mode === "random"
      ? ""
      : ` · <span class="ksMuted">${t("GM {{mode}}", { mode: resolution.mode })}</span>`;
  return `<div class="ksOutcome"><div class="ksMuted">${t("Resolution")}</div><b>${escapeHtml(resolution.event.name)}</b> — <b>${resolution.check.degree.toUpperCase()}</b> (${resolution.check.total} vs ${resolution.check.dc})${mode}<br/>${escapeHtml(resolution.text)}${resolution.applied.length ? `<br/><span class="ksMuted">${t("Applied: {{list}}", { list: resolution.applied.join(", ") })}</span>` : ""}${resolution.continuous ? `<br/><span class="ksMuted">${t("Continuous event")}</span>` : ""}</div>`;
}
