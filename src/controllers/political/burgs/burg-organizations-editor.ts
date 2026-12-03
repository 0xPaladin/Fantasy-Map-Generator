import { kingdomAliasNamesForDowntime, matchesDowntimeBuildingQuery } from "@/data/pathfinder-building-aliases";
import {
  getPfBuilding,
  getPfManager,
  getPfOrganization,
  getPfRoom,
  getPfTeam,
  PF_BUILDINGS_CATALOG,
  PF_MANAGERS_CATALOG,
  PF_ORGANIZATIONS_CATALOG,
  PF_ROOMS_CATALOG,
  PF_TEAMS_CATALOG
} from "@/data/pathfinder-downtime";
import { BurgDowntime } from "@/model/political/burg-downtime";
import type { Burg } from "@/model/political/burgs-generator";
import { FateSheets } from "@/model/political/fate-sheets";
import { Kingdom } from "@/model/political/kingdom";
import { structureDef } from "@/model/political/kingdom-settlements";
import { getMoneySymbol } from "@/model/units";
import type { FateOrganization } from "@/types/fate";
import type {
  BurgBuilding,
  BurgManagerAssignment,
  BurgOrganization,
  BurgRoomInstance,
  BurgTeamInstance,
  BurgVehicleStatus,
  DowntimeCapitalCost,
  DowntimeCapitalPool,
  DowntimeCapitalType,
  DowntimeOrganizationBreakdown,
  PfBuildingDef
} from "@/types/pathfinder-downtime";
import { Dialog } from "@/ui/dialog/dialog";
import { bindFateSheetEvents, fateSheetStyle, renderFateSheetBody } from "@/ui/fate-sheet-view";
import { bindRuleSystemPill, renderRuleSystemPill, ruleSystemPillStyle } from "@/ui/rule-system-pill";
import { tip } from "@/ui/tooltips";
import { escapeHtml } from "@/utils";
import { t } from "@/utils/i18n";
import { ensureEl, findEl } from "@/utils/node-utils";
import { rn } from "@/utils/number-utils";
import { errorText } from "@/utils/string-utils";

const DIALOG_ID = "burgOrganizationsDialog";
const CAPITAL_TYPES: readonly DowntimeCapitalType[] = ["gp", "goods", "influence", "labor", "magic"];
const CAPITAL_SHORT: Record<DowntimeCapitalType, string> = {
  gp: "gp",
  goods: "Goods",
  influence: "Inf",
  labor: "Labor",
  magic: "Magic"
};
const TEAMS = Object.values(PF_TEAMS_CATALOG);
const ORGANIZATIONS = Object.values(PF_ORGANIZATIONS_CATALOG);
const BUILDINGS = Object.values(PF_BUILDINGS_CATALOG);
const ROOMS = Object.values(PF_ROOMS_CATALOG).filter(room => !room.augmentation);
const MANAGERS = Object.values(PF_MANAGERS_CATALOG);

type Tab = "organizations" | "buildings";

let currentBurgId: number | null = null;
let onChange: (() => void) | undefined;
let activeTab: Tab = "organizations";
let cleanupRulePill: (() => void) | undefined;
const collapsedOrganizations = new Set<string>();
const collapsedBuildings = new Set<string>();
let buildingTemplateFilter = "";

function isFateMode(): boolean {
  return FateSheets.getRuleSystem() === "fate";
}

function currentBurg(): Burg | undefined {
  if (currentBurgId === null) return undefined;
  const burg = pack.burgs[currentBurgId];
  return burg && !burg.removed ? burg : undefined;
}

function state() {
  return currentBurg()?.downtime;
}

function open(burgId: number, onClose?: () => void): void {
  if (options.app.mode) return;
  const burg = pack.burgs[burgId];
  if (!burg || burg.removed) return;

  currentBurgId = burgId;
  onChange = onClose;
  activeTab = "organizations";
  collapsedOrganizations.clear();
  collapsedBuildings.clear();
  buildingTemplateFilter = "";

  Dialog.destroy(DIALOG_ID);
  ensureEl("dialogs").insertAdjacentHTML("beforeend", markup(burg));
  Dialog.open(DIALOG_ID, {
    title: dialogTitle(burg),
    width: "auto",
    minWidth: Math.min(560, Math.round((window.innerWidth || 1200) - 32)),
    maxWidth: Math.min(900, Math.round((window.innerWidth || 1200) - 32)),
    maxHeight: Math.round((window.innerHeight || 800) * 0.9),
    resizable: true,
    position: { my: "center", at: "center", of: "svg" },
    onClose: close
  });

  const root = ensureEl(DIALOG_ID);
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChangeEvent);
  root.addEventListener("input", onInputEvent);
  cleanupRulePill = bindRuleSystemPill(root, () => {
    const titleEl = root.closest(".ui-dialog")?.querySelector(".ui-dialog-title");
    if (titleEl) titleEl.textContent = dialogTitle(burg);
    update();
  });
  bindFateSheetEvents(root, (orgId, apply) => {
    const activeBurg = currentBurg();
    if (!activeBurg) return;
    if (run(() => FateSheets.withOrganization(activeBurg.i!, orgId, apply))) update();
  });
  render();
}

function dialogTitle(burg: Burg): string {
  return isFateMode()
    ? t("Organizations — {{burg}}", { burg: burg.name ?? "" })
    : t("Organizations & Buildings — {{burg}}", { burg: burg.name ?? "" });
}

function close(): void {
  const callback = onChange;
  cleanupRulePill?.();
  cleanupRulePill = undefined;
  currentBurgId = null;
  onChange = undefined;
  collapsedOrganizations.clear();
  collapsedBuildings.clear();
  buildingTemplateFilter = "";
  Dialog.destroy(DIALOG_ID);
  callback?.();
}

function markup(burg: Burg): string {
  return /* html */ `<div id="${DIALOG_ID}" class="dialog" data-burg-id="${burg.i}">
    <style>
      #${DIALOG_ID} { width: 0; min-width: 100%; max-width: 100%; overflow-x: hidden; background-color: var(--bg-dialogs, #fafafa); box-sizing: border-box; }
      #${DIALOG_ID} > div { width: auto; }
      #${DIALOG_ID} .dialogTabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 6px 0; }
      #${DIALOG_ID} .tabBtn { border: 1px solid #d4d4d4; background: #f7f7f7; padding: 2px 7px; cursor: pointer; }
      #${DIALOG_ID} .tabBtn.active { background: #e3e3e3; font-weight: bold; }
      #${DIALOG_ID} .boPanels { width: auto; overflow-y: auto; overflow-x: hidden; max-height: calc(85vh - 11em); min-height: 0; padding-right: 0.25em; scrollbar-gutter: stable; box-sizing: border-box; }
      #${DIALOG_ID} .tabPanel { width: auto; }
      #${DIALOG_ID} .boSummary { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) auto; align-items: center; gap: 0.35em 1em; border-bottom: 1px solid #d4d4d4; padding-bottom: 5px; font-size: 0.95em; }
      #${DIALOG_ID} .boSummary > strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #${DIALOG_ID} .boSummary > :nth-child(2) { text-align: center; }
      #${DIALOG_ID} .boSummaryRight { display: flex; align-items: center; justify-content: flex-end; gap: 0.5em; flex-wrap: wrap; }
      #${DIALOG_ID} .boBadge { border: 1px solid #d4d4d4; border-radius: 1em; padding: 0 0.5em; background: #f7f7f7; font-size: 0.9em; white-space: nowrap; }
      #${DIALOG_ID} .boBadge.good { color: #1b5e20; border-color: #a5d6a7; background: #e8f5e9; }
      #${DIALOG_ID} .boBadge.warn { color: #8a5a00; border-color: #ffcc80; background: #fff3e0; }
      #${DIALOG_ID} .boCard { border: 1px solid #d4d4d4; border-radius: 4px; padding: 6px; margin: 8px 0; background: #fff; overflow: hidden; }
      #${DIALOG_ID} .boCardHead { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
      #${DIALOG_ID} .boCardHead input { font-weight: bold; width: 14em; max-width: 100%; }
      #${DIALOG_ID} .boOrgHead, #${DIALOG_ID} .boBuildingHead { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr); align-items: center; gap: 0.5em; }
      #${DIALOG_ID} .boOrgIdentity, #${DIALOG_ID} .boBuildingIdentity { display: flex; align-items: center; gap: 0.35em; min-width: 0; }
      #${DIALOG_ID} .boOrgIdentity input, #${DIALOG_ID} .boBuildingIdentity input { flex: 1 1 auto; width: 100%; min-width: 0; font-weight: bold; }
      #${DIALOG_ID} .boOrgIdentity select { flex: 0 1 8em; min-width: 0; }
      #${DIALOG_ID} .boOrgToggle, #${DIALOG_ID} .boBuildingToggle { flex: 0 0 auto; border: 0; background: none; padding: 0 0.1em; cursor: pointer; }
      #${DIALOG_ID} .boOrgMeta, #${DIALOG_ID} .boBuildingMeta { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.3em; min-width: 0; font-size: 0.9em; }
      #${DIALOG_ID} .boOrgMeta select, #${DIALOG_ID} .boBuildingMeta select { max-width: 10em; min-width: 0; }
      #${DIALOG_ID} .boOrgActions, #${DIALOG_ID} .boBuildingActions { display: flex; flex-wrap: wrap; gap: 0.3em; justify-content: flex-end; }
      #${DIALOG_ID} .boOrgNote { width: 100%; min-height: 3em; resize: vertical; margin-top: 4px; box-sizing: border-box; }
      
      #${DIALOG_ID} .boOrgFacts { display: grid; grid-template-columns: minmax(0, auto) minmax(0, 1fr) minmax(0, auto); align-items: center; gap: 0.5em; margin: 0.35em 0; font-size: 0.92em; }
      #${DIALOG_ID} .boOrgHqLine { display: flex; align-items: center; justify-content: center; gap: 0.3em; flex-wrap: wrap; min-width: 0; }
      #${DIALOG_ID} .boOrgFacts > .boOrgCost { justify-self: end; text-align: right; }
      #${DIALOG_ID} .boBuildingToggles { display: flex; flex-wrap: wrap; gap: 0.6em; }
      #${DIALOG_ID} .boBuildingFacts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; gap: 0.3em 0.8em; margin: 0.35em 0; font-size: 0.92em; }
      #${DIALOG_ID} .boBuildingFacts > div { text-align: center; }
      #${DIALOG_ID} .boBuildingFacts > div:first-child { text-align: left; }
      #${DIALOG_ID} .boBuildingFacts > div:last-child { text-align: right; }
      #${DIALOG_ID} .boBuildingBody { margin-top: 0.35em; }
      #${DIALOG_ID} .boTreasuryRow { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35em 1em; margin-top: 6px; font-size: 0.92em; }
      #${DIALOG_ID} .boTreasuryRow label { display: flex; align-items: center; gap: 0.3em; }
      #${DIALOG_ID} .boTreasuryRow input { width: 5em; }
      #${DIALOG_ID} .boIncomeCard, #${DIALOG_ID} .boManagersCard { border: 1px solid #e0e0e0; border-radius: 4px; padding: 5px; margin-top: 6px; background: #fafafa; }
      #${DIALOG_ID} .boIncomeTitle { font-weight: bold; margin-bottom: 2px; }
      #${DIALOG_ID} .boManagerAdd { display: flex; flex-wrap: wrap; gap: 0.35em 1em; align-items: center; margin: 0.35em 0; font-size: 0.92em; }
      #${DIALOG_ID} .boManagerAdd input, #${DIALOG_ID} .boManagerAdd select { min-width: 0; }
      #${DIALOG_ID} .boManagersTable input { width: 100%; min-width: 0; }
      #${DIALOG_ID} .boIncomeNetRow td { border-top: 1px solid #d4d4d4; }
      #${DIALOG_ID} .boTogglePill { border: 1px solid #d4d4d4; border-radius: 1em; background: #f7f7f7; padding: 0 0.55em; cursor: pointer; font-size: 0.85em; line-height: 1.6; }
      #${DIALOG_ID} .boTogglePill.active { background: #e8f5e9; border-color: #a5d6a7; color: #1b5e20; }
      #${DIALOG_ID} .boTogglePill.private.active { background: #fff3e0; border-color: #ffcc80; color: #8a5a00; }
      #${DIALOG_ID} .boTogglePill.broken.active { background: #ffebee; border-color: #ef9a9a; color: #b71c1c; }
      #${DIALOG_ID} .boOrgCost { text-align: right; }
      #${DIALOG_ID} .boOrgHqLine select { max-width: 12em; }
      #${DIALOG_ID} .boOrgBody { margin-top: 0.35em; }
      #${DIALOG_ID} .boMuted { opacity: 0.7; font-size: 0.9em; }
      #${DIALOG_ID} .boRow { display: flex; flex-wrap: wrap; gap: 0.5em 1em; align-items: center; margin: 0.35em 0; font-size: 0.92em; }
      #${DIALOG_ID} .boTable { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 0.35em 0; }
      #${DIALOG_ID} .boTable th, #${DIALOG_ID} .boTable td { border-bottom: 1px solid #eee; padding: 2px 4px; text-align: left; vertical-align: middle; }
      #${DIALOG_ID} .boTable th { font-weight: 600; font-size: 0.85em; opacity: 0.8; }
      #${DIALOG_ID} .boTable th:first-child, #${DIALOG_ID} .boTable td:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #${DIALOG_ID} .boTable select { width: 100%; max-width: none; min-width: 0; }
      #${DIALOG_ID} .boQuick { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-bottom: 6px; }
      #${DIALOG_ID} .boQuick input, #${DIALOG_ID} .boQuick select { max-width: 34em; min-width: 0; }
      #${DIALOG_ID} .boQuickInline { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-top: 4px; }
      #${DIALOG_ID} .boQuickInline input { width: 5em; }
      #${DIALOG_ID} .boSmall { font-size: 0.85em; opacity: 0.8; }
      #${DIALOG_ID} .boEmpty { font-style: italic; opacity: 0.7; margin: 6px 0; }
      ${ruleSystemPillStyle(`#${DIALOG_ID}`)}
      ${fateSheetStyle(`#${DIALOG_ID}`)}
    </style>
    <div id="boSummary"></div>
    <div class="dialogTabs">
      <button type="button" class="tabBtn active" data-tab="organizations">${t("Organizations & Teams")}</button>
      <button type="button" class="tabBtn" data-tab="buildings">${t("Buildings & Rooms")}</button>
    </div>
    <div class="boPanels">
      <div class="tabPanel" data-panel="organizations">
        <div id="boOrgQuick"></div>
        <div id="boOrgCards"></div>
      </div>
      <div class="tabPanel" data-panel="buildings" style="display: none">
        <div id="boBuildingQuick"></div>
        <div id="boBuildingCards"></div>
      </div>
    </div>
  </div>`;
}

function render(): void {
  const burg = currentBurg();
  const root = findEl(DIALOG_ID);
  if (!burg || !root) return;

  ensureEl("boSummary").innerHTML = renderSummary(burg);
  const fate = isFateMode();
  const tabs = root.querySelector<HTMLElement>(".dialogTabs");
  if (tabs) tabs.style.display = fate ? "none" : "";
  if (fate) {
    ensureEl("boOrgQuick").innerHTML = renderFateOrgQuick();
    ensureEl("boOrgCards").innerHTML = renderFateOrgCards(burg);
    ensureEl("boBuildingQuick").innerHTML = "";
    ensureEl("boBuildingCards").innerHTML = "";
    const orgPanel = root.querySelector<HTMLElement>('.tabPanel[data-panel="organizations"]');
    const bldPanel = root.querySelector<HTMLElement>('.tabPanel[data-panel="buildings"]');
    if (orgPanel) orgPanel.style.display = "";
    if (bldPanel) bldPanel.style.display = "none";
    return;
  }

  ensureEl("boOrgQuick").innerHTML = renderOrgQuick();
  ensureEl("boOrgCards").innerHTML = renderOrgCards(burg);
  ensureEl("boBuildingQuick").innerHTML = renderBuildingQuick();
  ensureEl("boBuildingCards").innerHTML = renderBuildingCards(burg);
  applyTab();
}

function update(): void {
  render();
  onChange?.();
}

function renderSummary(burg: Burg): string {
  if (isFateMode()) {
    const organizations = burg.fate?.organizations.length ?? 0;
    return `<div class="boSummary">
      <strong>${escapeHtml(burg.name ?? "")}</strong>
      <div>${t("{{count}} Orgs", { count: organizations })}</div>
      <div class="boSummaryRight">${renderRuleSystemPill("fate")}</div>
    </div>`;
  }

  const downtime = burg.downtime;
  const breakdown = BurgDowntime.calculateBurgBreakdown(burg);
  const organizations = downtime?.organizations.length ?? 0;
  const buildings = downtime?.buildings.length ?? 0;
  const rooms = downtime?.buildings.reduce((sum, building) => sum + building.rooms.length, 0) ?? 0;
  const pool = downtime?.capital ? renderPool(downtime.capital) : "";
  const middle = [
    t("{{count}} Orgs", { count: organizations }),
    t("{{count}} Teams", { count: breakdown.teamCount }),
    `<span class="boBadge">${breakdown.headcount} ${t("people")} <i class="icon-user"></i></span>`
  ].join(" • ");
  const right = [
    t("{{count}} Buildings", { count: buildings }),
    t("{{count}} Rooms", { count: rooms }),
    ...(pool ? [`${t("Pool")}: ${pool}`] : [])
  ].join(" • ");

  return `<div class="boSummary">
    <strong>${escapeHtml(burg.name ?? "")}</strong>
    <div>${middle}</div>
    <div class="boSummaryRight"><span>${right}</span>${renderRuleSystemPill("pathfinder")}</div>
  </div>`;
}

function renderPool(pool: DowntimeCapitalPool): string {
  return CAPITAL_TYPES.filter(type => pool[type] !== 0)
    .map(type => `${pool[type]} ${CAPITAL_SHORT[type]}`)
    .join(", ");
}

function renderOrgQuick(): string {
  const templateOptions = ORGANIZATIONS.map(
    organization =>
      `<option value="${organization.id}">${escapeHtml(organization.name)} · ${organization.createCost.gp} gp · ${organization.teams
        .map(recipe => `${recipe.count}× ${getPfTeam(recipe.teamId)?.name ?? recipe.teamId}`)
        .join(", ")}</option>`
  ).join("");

  return `<div class="boQuick">
    <input id="boNewOrgName" placeholder="${t("Organization name")}" style="flex: 1 1 10em; max-width: 16em" />
    <select id="boNewOrgTemplate" style="flex: 2 1 18em">
      <option value="">${t("Custom organization")}</option>
      ${templateOptions}
    </select>
    <button type="button" data-action="create-org">${t("+ Create Organization")}</button>
  </div>`;
}

function renderFateOrgQuick(): string {
  return `<div class="boQuick">
    <input id="boNewFateOrgName" placeholder="${t("Organization name")}" style="flex: 1 1 14em; max-width: 20em" />
    <button type="button" data-action="create-fate-org">${t("+ Create Organization")}</button>
  </div>`;
}

function renderFateOrgCards(burg: Burg): string {
  const organizations = burg.fate?.organizations ?? [];
  if (!organizations.length) return `<div class="boEmpty">${t("No organizations in this burg")}</div>`;
  return organizations.map(organization => renderFateOrganizationCard(burg, organization)).join("");
}

function renderFateOrganizationCard(burg: Burg, organization: FateOrganization): string {
  const collapsed = collapsedOrganizations.has(organization.id);
  const toggleIcon = collapsed ? "icon-right-open" : "icon-down-open";
  const parentOptions = renderFateParentOptions(burg, organization);

  return `<div class="boCard" data-fate-org="${organization.id}" data-collapsed="${collapsed}">
    <div class="boOrgHead">
      <div class="boOrgIdentity">
        <button
          type="button"
          class="boOrgToggle ${toggleIcon}"
          data-action="toggle-org"
          data-org="${organization.id}"
          data-tip="${collapsed ? t("Expand organization") : t("Collapse organization")}"
          aria-expanded="${!collapsed}"
        ></button>
        <input class="boFateOrgName" data-org="${organization.id}" value="${escapeHtml(organization.name)}" data-tip="${t("Rename organization")}" />
        <select class="boFateOrgParent" data-org="${organization.id}" data-tip="${t("Parent organization")}">${parentOptions}</select>
      </div>
      <div class="boOrgMeta">
        <span class="boBadge ruleSystem--fate">FATE</span>
      </div>
      <div class="boOrgActions">
        <button type="button" data-action="remove-fate-org" data-org="${organization.id}" data-tip="${t("Remove")}" class="icon-trash"></button>
      </div>
    </div>
    <div class="boOrgBody" style="${collapsed ? "display: none" : ""}">
      ${renderFateSheetBody(organization.id, organization)}
    </div>
  </div>`;
}

function renderFateParentOptions(burg: Burg, organization: FateOrganization): string {
  const options = [`<option value="">${t("None")}</option>`];
  for (const otherBurg of pack.burgs) {
    if (!otherBurg?.i || otherBurg.removed) continue;
    for (const other of otherBurg.fate?.organizations ?? []) {
      if (otherBurg.i === burg.i && other.id === organization.id) continue;
      const selected = organization.parent?.burgId === otherBurg.i && organization.parent.organizationId === other.id;
      options.push(
        `<option value="${otherBurg.i}|${other.id}" ${selected ? "selected" : ""}>${escapeHtml(other.name)} - ${escapeHtml(otherBurg.name ?? "")}</option>`
      );
    }
  }
  return options.join("");
}

function renderOrgCards(burg: Burg): string {
  const organizations = burg.downtime?.organizations ?? [];
  if (!organizations.length) return `<div class="boEmpty">${t("No organizations in this burg")}</div>`;
  return organizations.map(organization => renderOrganizationCard(burg, organization)).join("");
}

function renderOrganizationCard(burg: Burg, organization: BurgOrganization): string {
  const breakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);
  const template = organization.templateId ? getPfOrganization(organization.templateId) : undefined;
  const cost = organizationCost(organization);
  const linkedBuildingId = organization.buildingIds[0] ?? "";
  const buildingOptions = [
    `<option value="">${t("None")}</option>`,
    ...(burg.downtime?.buildings ?? []).map(
      building =>
        `<option value="${building.id}" ${linkedBuildingId === building.id ? "selected" : ""}>${escapeHtml(building.name)}</option>`
    )
  ].join("");
  const teamRows = organization.teams.map(team => renderTeamRow(organization, team, breakdown)).join("");
  const teamOptions = TEAMS.map(
    team => `<option value="${team.id}">${escapeHtml(team.name)} (+${team.earningsBonus})</option>`
  ).join("");
  const collapsed = collapsedOrganizations.has(organization.id);
  const toggleIcon = collapsed ? "icon-right-open" : "icon-down-open";
  const outputPill = breakdown.hasBuilding ? "" : `<span class="boBadge warn">${t("Output halved")}</span>`;
  const parentOptions = renderParentOptions(burg, organization);

  return `<div class="boCard" data-org="${organization.id}" data-collapsed="${collapsed}">
    <div class="boOrgHead">
      <div class="boOrgIdentity">
        <button
          type="button"
          class="boOrgToggle ${toggleIcon}"
          data-action="toggle-org"
          data-org="${organization.id}"
          data-tip="${collapsed ? t("Expand organization") : t("Collapse organization")}"
          aria-expanded="${!collapsed}"
        ></button>
        <input class="boOrgName" data-org="${organization.id}" value="${escapeHtml(organization.name)}" data-tip="${t("Rename organization")}" />
        <select class="boOrgParent" data-org="${organization.id}" data-tip="${t("Parent organization")}">${parentOptions}</select>
      </div>
      <div class="boOrgMeta">
        <span class="boMuted">${escapeHtml(template?.name ?? t("Custom organization"))}</span>
        <span class="boBadge" data-tip="${t("Headcount")}">${breakdown.headcount} ${t("people")} <i class="icon-user"></i></span>
      </div>
      <div class="boOrgActions">
        <button type="button" data-action="remove-org" data-org="${organization.id}" data-tip="${t("Remove")}" class="icon-trash"></button>
        <button type="button" data-action="sell-org" data-org="${organization.id}" data-tip="${t("Sell for half the create cost")}">${t("Sell (50%)")}</button>
      </div>
    </div>
    <textarea class="boOrgNote" data-org="${organization.id}" placeholder="${t("Notes")}">${escapeHtml(organization.note ?? "")}</textarea>
    <div class="boOrgFacts">
      <button type="button" class="boTogglePill private ${organization.private ? "active" : ""}" data-action="toggle-org-private" data-org="${organization.id}">${t("Private")}</button>
      <div class="boOrgHqLine">
        <span class="boMuted">${t("HQ")}</span>
        <select class="boOrgHqSelect" data-org="${organization.id}">${buildingOptions}</select>
        ${outputPill}
      </div>
      <div class="boOrgCost">${t("Cost")}: ${formatCost(cost)}</div>
    </div>
    <div class="boOrgBody" style="${collapsed ? "display: none" : ""}">
      <table class="boTable boTeamTable">
        <colgroup>
          <col style="width: 26%" /><col style="width: 13%" /><col style="width: 13%" /><col style="width: 11%" /><col style="width: 27%" /><col style="width: 2.4em" />
        </colgroup>
        <thead><tr>
          <th>${t("Team")}</th><th>${t("People / level")}</th><th>${t("Output")}</th><th>${t("Earnings")}</th><th>${t("Upgrade")}</th><th></th>
        </tr></thead>
        <tbody>${teamRows}</tbody>
      </table>
      <div class="boQuickInline" data-org="${organization.id}">
        <select class="boAddTeamSelect">${teamOptions}</select>
        <input type="number" class="boAddTeamCount" min="1" step="1" value="1" />
        <button type="button" data-action="add-team" data-org="${organization.id}">${t("+ Add Team")}</button>
      </div>
      ${renderOrganizationManagers(burg, organization)}
      ${renderOrganizationTreasury(organization)}
      ${renderOrganizationIncome(burg, organization)}
    </div>
  </div>`;
}

function renderOrganizationTreasury(organization: BurgOrganization): string {
  const treasury = organization.treasury ?? zeroCost();
  const fields = CAPITAL_TYPES.map(
    type =>
      `<label>${CAPITAL_SHORT[type]} <input type="number" class="boOrgTreasury" data-org="${organization.id}" data-resource="${type}" value="${treasury[type]}" step="1" /></label>`
  ).join("");
  return `<div class="boTreasuryRow"><strong>${t("Treasury")}:</strong>${fields}</div>`;
}

function renderParentOptions(burg: Burg, organization: BurgOrganization): string {
  const options = [`<option value="">${t("None")}</option>`];
  for (const otherBurg of pack.burgs) {
    if (!otherBurg?.i || otherBurg.removed) continue;
    for (const other of otherBurg.downtime?.organizations ?? []) {
      if (otherBurg.i === burg.i && other.id === organization.id) continue;
      const selected = organization.parent?.burgId === otherBurg.i && organization.parent.organizationId === other.id;
      options.push(
        `<option value="${otherBurg.i}|${other.id}" ${selected ? "selected" : ""}>${escapeHtml(other.name)} - ${escapeHtml(otherBurg.name ?? "")}</option>`
      );
    }
  }
  return options.join("");
}

function renderOrganizationIncome(burg: Burg, organization: BurgOrganization): string {
  const organizationBreakdown = BurgDowntime.calculateOrganizationBreakdown(burg, organization.id);
  const teamContributions = organization.private
    ? []
    : organizationBreakdown.contributions.filter(item => item.source === "team");
  const buildings = organization.buildingIds
    .map(id => burg.downtime?.buildings.find(building => building.id === id))
    .filter((building): building is BurgBuilding => Boolean(building));
  const rows = [
    renderIncomeRow(t("Teams"), teamContributions),
    ...buildings.map(building => {
      const breakdown = BurgDowntime.calculateBuildingBreakdown(burg, building.id);
      return renderIncomeRow(escapeHtml(building.name), organization.private ? [] : breakdown.contributions);
    })
  ];
  const hasManager =
    Boolean(organization.managers?.length) || buildings.some(building => Boolean(building.managers?.length));
  if (hasManager) {
    rows.push(
      `<tr class="boIncomeManagerRow"><td>${t("Manager wages")}</td><td>−${rn(organizationBreakdown.dailyManagerWageGp, 2)} ${getMoneySymbol()}/${t("day")}</td><td>—</td></tr>`,
      `<tr class="boIncomeNetRow"><td><strong>${t("Net Take 10")}</strong></td><td></td><td><strong>${formatGp(organizationBreakdown.netTake10GpPerDay)}</strong></td></tr>`
    );
  }

  return `<div class="boIncomeCard">
    <div class="boIncomeTitle">${t("Income")}</div>
    <table class="boTable">
      <colgroup>
        <col style="width: 40%" /><col style="width: 36%" /><col style="width: 24%" />
      </colgroup>
      <thead><tr><th>${t("Source")}</th><th>${t("Earnings")}</th><th>${t("Take 10 (day)")}</th></tr></thead>
      <tbody>${rows.join("")}</tbody>
    </table>
  </div>`;
}

function renderOrganizationManagers(burg: Burg, organization: BurgOrganization): string {
  const buildings = organization.buildingIds
    .map(id => burg.downtime?.buildings.find(building => building.id === id))
    .filter((building): building is BurgBuilding => Boolean(building));
  const rows: string[] = [];
  for (const manager of organization.managers ?? []) {
    rows.push(renderManagerRow(t("Organization"), "org", organization.id, manager));
  }
  for (const building of buildings) {
    for (const manager of building.managers ?? []) {
      rows.push(renderManagerRow(escapeHtml(building.name), "building", building.id, manager));
    }
  }
  const targetOptions = [
    `<option value="org|${organization.id}">${t("Organization")}</option>`,
    ...buildings.map(building => `<option value="building|${building.id}">${escapeHtml(building.name)}</option>`)
  ].join("");

  return `<div class="boManagersCard">
    <div class="boIncomeTitle">${t("Managers")}</div>
    <table class="boTable boManagersTable">
      <colgroup>
        <col style="width: 15%" /><col style="width: 22%" /><col style="width: 18%" /><col style="width: 8%" /><col style="width: 9%" /><col style="width: 18%" /><col style="width: 2.4em" />
      </colgroup>
      <thead><tr><th>${t("Target")}</th><th>${t("Manager")}</th><th>${t("Custom name")}</th><th>${t("Wage")}</th><th>${t("Active")}</th><th>${t("Status")}</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.join("") : `<tr><td colspan="7" class="boMuted">${t("No managers")}</td></tr>`}</tbody>
    </table>
    <div class="boManagerAdd">
      <select class="boManagerAddTarget">${targetOptions}</select>
      <select class="boManagerAddSelect">${managerAddOptions()}</select>
      <input class="boManagerAddName" placeholder="${t("Custom name")}" />
      <button type="button" data-action="add-manager" data-org="${organization.id}">${t("+ Add Manager")}</button>
    </div>
  </div>`;
}

function renderManagerRow(
  targetName: string,
  kind: "org" | "building",
  id: string,
  assignment: BurgManagerAssignment
): string {
  const definition = getPfManager(assignment.managerId);
  return `<tr>
    <td>${targetName}</td>
    <td><select class="boManagerSelect" data-manager-kind="${kind}" data-manager-id="${id}" data-manager-instance="${assignment.id}">${managerOptions(assignment.managerId)}</select></td>
    <td><input class="boManagerName" data-manager-kind="${kind}" data-manager-id="${id}" data-manager-instance="${assignment.id}" value="${escapeHtml(assignment.customName ?? "")}" placeholder="${t("Custom name")}" /></td>
    <td><input class="boManagerWage" type="number" min="0" step="1" data-manager-kind="${kind}" data-manager-id="${id}" data-manager-instance="${assignment.id}" value="${assignment.wageGp ?? ""}" placeholder="${definition?.wageGp ?? ""}" /></td>
    <td><button type="button" class="boTogglePill ${assignment.active ? "active" : ""}" data-action="toggle-manager-active" data-manager-kind="${kind}" data-manager-id="${id}" data-manager-instance="${assignment.id}">${assignment.active ? t("Active") : t("Inactive")}</button></td>
    <td>${managerStatus(assignment)}</td>
    <td><button type="button" data-action="remove-manager" data-manager-kind="${kind}" data-manager-id="${id}" data-manager-instance="${assignment.id}" class="icon-trash" data-tip="${t("Remove")}"></button></td>
  </tr>`;
}

function managerOptions(selectedId?: string): string {
  return [
    `<option value="">${t("None")}</option>`,
    ...MANAGERS.map(
      manager =>
        `<option value="${manager.id}" ${selectedId === manager.id ? "selected" : ""}>${escapeHtml(manager.name)} (${manager.wageGp} gp/day)</option>`
    )
  ].join("");
}

function managerAddOptions(): string {
  return [
    `<option value="">${t("Select manager")}</option>`,
    ...MANAGERS.map(
      manager => `<option value="${manager.id}">${escapeHtml(manager.name)} (${manager.wageGp} gp/day)</option>`
    )
  ].join("");
}

function managerStatus(assignment: BurgManagerAssignment | undefined): string {
  if (!assignment) return `<span class="boMuted">${t("Unmanaged")}</span>`;
  if (!assignment.active) return `<span class="boMuted">${t("Inactive")}</span>`;
  return `<span class="boBadge good">🛡️ ${t("Protected (14d)")}</span>`;
}

function renderIncomeRow(
  source: string,
  contributions: readonly { capitalType: DowntimeCapitalType; modifier: number }[]
): string {
  const modifiers = zeroCost();
  for (const contribution of contributions) modifiers[contribution.capitalType] += contribution.modifier;
  const take10: string[] = [];
  if (modifiers.gp > 0) take10.push(formatGp((10 + modifiers.gp) / 10));
  for (const type of CAPITAL_TYPES) {
    if (type === "gp") continue;
    const total = 10 + modifiers[type];
    const points = total >= 20 ? Math.floor(total / 10) : 0;
    if (points) take10.push(`${points} ${CAPITAL_SHORT[type]}`);
  }
  return `<tr><td>${source}</td><td>${formatModifiers(modifiers)}</td><td>${take10.length ? take10.join(" · ") : "—"}</td></tr>`;
}

function renderTeamRow(
  organization: BurgOrganization,
  team: BurgTeamInstance,
  breakdown: DowntimeOrganizationBreakdown
): string {
  const definition = getPfTeam(team.teamId);
  if (!definition) return "";
  const contribution = breakdown.contributions.find(item => item.source === "team" && item.sourceId === team.id);
  const effective = contribution
    ? `+${contribution.modifier}${contribution.modifier < contribution.baseBonus ? ` (${t("halved")})` : ""}`
    : "—";
  const capitalOptions = [
    ...definition.earningsTypes.map(
      type =>
        `<option value="${type}" ${!team.private && team.targetCapital === type ? "selected" : ""}>${CAPITAL_SHORT[type]}</option>`
    ),
    `<option value="private" ${team.private ? "selected" : ""}>${t("Private")}</option>`
  ].join("");
  const upgrades = definition.upgradesTo
    .map(targetId => {
      const target = getPfTeam(targetId);
      if (!target) return "";
      return `<option value="${target.id}">${escapeHtml(target.name)} (${deltaLabel(definition, target)})</option>`;
    })
    .join("");
  const level = definition.maxLevel ? `${definition.minLevel}–${definition.maxLevel}` : String(definition.minLevel);

  return `<tr data-team="${team.id}">
    <td>${escapeHtml(team.customName?.trim() || definition.name)}</td>
    <td>${definition.sizePeople} / ${t("Lv")} ${level}</td>
    <td><select class="boTeamCapital" data-org="${organization.id}" data-team="${team.id}">${capitalOptions}</select></td>
    <td>${effective}</td>
    <td><select class="boTeamUpgrade" data-org="${organization.id}" data-team="${team.id}" ${upgrades ? "" : "disabled"}>
      <option value="">${t("—")}</option>${upgrades}
    </select></td>
    <td><button type="button" data-action="remove-team" data-org="${organization.id}" data-team="${team.id}" class="icon-trash" data-tip="${t("Remove")}"></button></td>
  </tr>`;
}

function buildingTemplateOptions(query = buildingTemplateFilter): string {
  const search = query.trim().toLowerCase();
  const buildings = search
    ? BUILDINGS.filter(building => matchesDowntimeBuildingQuery(building.id, search))
    : BUILDINGS;
  const buildingOptions = (list: readonly PfBuildingDef[]) =>
    list
      .map(
        building =>
          `<option value="${building.id}">${escapeHtml(building.name)} · ${building.referenceCost.gp} gp · ${building.rooms.reduce((sum, room) => sum + room.count, 0)} ${t("rooms")}</option>`
      )
      .join("");
  const structures = buildings.filter(building => !building.vehicleKind);
  const ships = buildings.filter(building => building.vehicleKind === "ship");
  const caravans = buildings.filter(building => building.vehicleKind === "caravan");
  return [
    `<optgroup label="${t("Structures")}">${buildingOptions(structures)}</optgroup>`,
    ships.length ? `<optgroup label="${t("Ships")}">${buildingOptions(ships)}</optgroup>` : "",
    caravans.length ? `<optgroup label="${t("Caravans")}">${buildingOptions(caravans)}</optgroup>` : ""
  ].join("");
}

function renderBuildingQuick(): string {
  const organizationOptions = (state()?.organizations ?? [])
    .map(organization => `<option value="${organization.id}">${escapeHtml(organization.name)}</option>`)
    .join("");

  return `<div class="boQuick">
    <input id="boNewBuildingName" placeholder="${t("Building name")}" />
    <input id="boNewBuildingSearch" type="search" placeholder="${t("Search buildings")}" value="${escapeHtml(
      buildingTemplateFilter
    )}" data-tip="${t("Search by name, including kingdom structure equivalents")}" />
    <select id="boNewBuildingTemplate">
      <option value="">${t("Custom building")}</option>
      ${buildingTemplateOptions()}
    </select>
    <select id="boNewBuildingOrg">
      <option value="">${t("No linked organization")}</option>
      ${organizationOptions}
    </select>
    <button type="button" data-action="create-building">${t("+ Construct Building")}</button>
  </div>`;
}

function renderBuildingCards(burg: Burg): string {
  const buildings = burg.downtime?.buildings ?? [];
  if (!buildings.length) return `<div class="boEmpty">${t("No buildings in this burg")}</div>`;
  return buildings.map(building => renderBuildingCard(burg, building)).join("");
}

function renderBuildingCard(burg: Burg, building: BurgBuilding): string {
  const breakdown = BurgDowntime.calculateBuildingBreakdown(burg, building.id);
  const template = building.templateId ? getPfBuilding(building.templateId) : undefined;
  const cost = buildingCost(building);
  const linked = breakdown.linkedOrganizationIds
    .map(id => burg.downtime?.organizations.find(organization => organization.id === id)?.name)
    .filter((name): name is string => Boolean(name))
    .map(name => `<span class="boBadge">${escapeHtml(name)}</span>`)
    .join("");
  const roomRows = building.rooms.map(room => renderRoomRow(building, room, breakdown.contributions)).join("");
  const roomOptions = ROOMS.map(
    room =>
      `<option value="${room.id}">${escapeHtml(room.name)}${room.earningsBonus ? ` (+${room.earningsBonus})` : ""}</option>`
  ).join("");
  const area = buildingArea(building);
  const collapsed = collapsedBuildings.has(building.id);
  const toggleIcon = collapsed ? "icon-right-open" : "icon-down-open";
  const vehicle = building.vehicle;
  const vehicleBadge = vehicle
    ? `<span class="boBadge">${vehicle.kind === "ship" ? "🚢" : "🛞"} ${t(vehicle.kind === "ship" ? "Ship" : "Caravan")}</span>`
    : "";
  const vehicleStatus = vehicle
    ? `<select class="boVehicleStatus" data-building="${building.id}" data-tip="${t("Vehicle status")}">${(
        ["docked", "traveling", "away"] as const
      )
        .map(
          status =>
            `<option value="${status}" ${vehicle.status === status ? "selected" : ""}>${t(status === "docked" ? "Docked" : status === "traveling" ? "Traveling" : "Away")}</option>`
        )
        .join("")}</select>`
    : "";
  const kingdomAliases = building.templateId ? kingdomAliasNamesForDowntime(building.templateId) : [];
  const kingdomLinks = Kingdom.structuresLinkedToDowntimeBuilding(burg.i, building.id)
    .map(instance => structureDef(instance)?.name)
    .filter((name): name is string => Boolean(name));

  return `<div class="boCard" data-building="${building.id}" data-collapsed="${collapsed}">
    <div class="boBuildingHead">
      <div class="boBuildingIdentity">
        <button
          type="button"
          class="boBuildingToggle ${toggleIcon}"
          data-action="toggle-building"
          data-building="${building.id}"
          data-tip="${collapsed ? t("Expand building") : t("Collapse building")}"
          aria-expanded="${!collapsed}"
        ></button>
        <input class="boBuildingName" data-building="${building.id}" value="${escapeHtml(building.name)}" data-tip="${t("Rename building")}" />
      </div>
      <div class="boBuildingMeta">
        ${vehicleBadge}
        ${vehicleStatus}
        <span class="boMuted">${escapeHtml(template?.name ?? t("Custom building"))}${
          kingdomAliases.length ? ` · ${t("Kingdom")}: ${escapeHtml(kingdomAliases.join(", "))}` : ""
        }</span>
        ${kingdomLinks.length ? `<span class="boBadge">${t("Kingdom structure")}: ${escapeHtml(kingdomLinks.join(", "))}</span>` : ""}
        ${linked}
      </div>
      <div class="boBuildingActions">
        <button type="button" data-action="remove-building" data-building="${building.id}" data-tip="${t("Remove")}" class="icon-trash"></button>
        <button type="button" data-action="sell-building" data-building="${building.id}" data-tip="${t("Sell for half the create cost")}">${t("Sell (50%)")}</button>
      </div>
    </div>
    <div class="boBuildingFacts">
      <div class="boBuildingToggles">
        <button type="button" class="boTogglePill private ${building.private ? "active" : ""}" data-action="toggle-building-pill" data-kind="private" data-building="${building.id}">${t("Private")}</button>
        <button type="button" class="boTogglePill broken ${building.broken ? "active" : ""}" data-action="toggle-building-pill" data-kind="broken" data-building="${building.id}">${t("Broken")}</button>
      </div>
      <div>${t("Rooms")}: ${building.rooms.length}${area ? ` · ${area}` : ""}</div>
      <div>${t("Cost")}: ${formatCost(cost)}</div>
    </div>
    <div class="boBuildingBody" style="${collapsed ? "display: none" : ""}">
      <table class="boTable">
        <colgroup>
          <col style="width: 18%" /><col style="width: 8%" /><col style="width: 12%" /><col style="width: 16%" /><col style="width: 10%" /><col style="width: 24%" /><col style="width: 2.4em" />
        </colgroup>
        <thead><tr>
          <th>${t("Room")}</th><th>${t("Capacity")}</th><th>${t("Output")}</th><th>${t("Augment")}</th><th>${t("Earnings")}</th><th>${t("Upgrade")}</th><th></th>
        </tr></thead>
        <tbody>${roomRows}</tbody>
      </table>
      <div class="boQuickInline" data-building="${building.id}">
        <select class="boAddRoomSelect">${roomOptions}</select>
        <input type="number" class="boAddRoomCount" min="1" step="1" value="1" />
        <button type="button" data-action="add-room" data-building="${building.id}">${t("+ Add Room")}</button>
      </div>
    </div>
  </div>`;
}

function renderRoomRow(
  building: BurgBuilding,
  room: BurgRoomInstance,
  contributions: readonly { source: string; sourceId: string; modifier: number; baseBonus: number }[]
): string {
  const definition = getPfRoom(room.roomId);
  if (!definition) return "";
  const contribution = contributions.find(item => item.source === "room" && item.sourceId === room.id);
  const effective = contribution
    ? `+${contribution.modifier}${contribution.modifier < contribution.baseBonus ? ` (${t("halved")})` : ""}`
    : "—";
  const capitalOptions = [
    ...(definition.earningsTypes.length
      ? definition.earningsTypes.map(
          type =>
            `<option value="${type}" ${!room.private && room.targetCapital === type ? "selected" : ""}>${CAPITAL_SHORT[type]}</option>`
        )
      : [`<option value="">${t("None")}</option>`]),
    `<option value="private" ${room.private ? "selected" : ""}>${t("Private")}</option>`
  ].join("");
  const upgrades = definition.upgradesTo
    .map(targetId => {
      const target = getPfRoom(targetId);
      if (!target) return "";
      return `<option value="${target.id}">${escapeHtml(target.name)} (${deltaLabel(definition, target)})</option>`;
    })
    .join("");

  return `<tr data-room="${room.id}">
    <td>${escapeHtml(room.customName?.trim() || definition.name)}</td>
    <td>${escapeHtml(definition.capacity ?? "—")}</td>
    <td><select class="boRoomCapital" data-building="${building.id}" data-room="${room.id}">${capitalOptions}</select></td>
    <td>
      <button type="button" class="boTogglePill boRoomFurnished ${room.furnished ? "active" : ""}" data-action="toggle-room-augment" data-kind="furnished" data-building="${building.id}" data-room="${room.id}" data-tip="${t("Furnishings: +5 earnings")}">F</button>
      <button type="button" class="boTogglePill boRoomFortified ${room.fortified ? "active" : ""}" data-action="toggle-room-augment" data-kind="fortified" data-building="${building.id}" data-room="${room.id}" data-tip="${t("Fortification")}">D</button>
      <button type="button" class="boTogglePill broken boRoomBroken ${room.broken ? "active" : ""}" data-action="toggle-room-augment" data-kind="broken" data-building="${building.id}" data-room="${room.id}" data-tip="${t("Broken: halves earnings")}">B</button>
    </td>
    <td>${effective}</td>
    <td><select class="boRoomUpgrade" data-building="${building.id}" data-room="${room.id}" ${upgrades ? "" : "disabled"}>
      <option value="">${t("—")}</option>${upgrades}
    </select></td>
    <td><button type="button" data-action="remove-room" data-building="${building.id}" data-room="${room.id}" class="icon-trash" data-tip="${t("Remove")}"></button></td>
  </tr>`;
}

function applyTab(): void {
  const root = findEl(DIALOG_ID);
  if (!root) return;
  root.querySelectorAll(".tabBtn").forEach(button => {
    button.classList.toggle("active", (button as HTMLElement).dataset.tab === activeTab);
  });
  root.querySelectorAll<HTMLElement>(".tabPanel").forEach(panel => {
    panel.style.display = panel.dataset.panel === activeTab ? "block" : "none";
  });
}

function onClick(event: Event): void {
  const target = event.target as HTMLElement;
  const tabButton = target.closest<HTMLElement>(".tabBtn");
  if (tabButton?.dataset.tab) {
    activeTab = tabButton.dataset.tab as Tab;
    applyTab();
    return;
  }

  const actionElement = target.closest<HTMLElement>("[data-action]");
  const burg = currentBurg();
  if (!actionElement || !burg) return;
  const action = actionElement.dataset.action;
  const organizationId = actionElement.dataset.org;
  const buildingId = actionElement.dataset.building;
  const teamId = actionElement.dataset.team;
  const roomId = actionElement.dataset.room;

  switch (action) {
    case "create-org": {
      const name = ensureEl<HTMLInputElement>("boNewOrgName").value;
      const templateId = ensureEl<HTMLSelectElement>("boNewOrgTemplate").value || undefined;
      const options: Parameters<typeof BurgDowntime.addOrganization>[1] = { name, templateId };
      if (run(() => BurgDowntime.addOrganization(burg.i!, options))) update();
      break;
    }
    case "create-fate-org": {
      const name = ensureEl<HTMLInputElement>("boNewFateOrgName").value;
      if (run(() => FateSheets.addOrganization(burg.i!, name))) update();
      break;
    }
    case "create-building": {
      const name = ensureEl<HTMLInputElement>("boNewBuildingName").value;
      const templateId = ensureEl<HTMLSelectElement>("boNewBuildingTemplate").value || undefined;
      const linkOrgId = ensureEl<HTMLSelectElement>("boNewBuildingOrg").value || undefined;
      if (run(() => BurgDowntime.addBuilding(burg.i!, { name, templateId, linkOrgId }))) update();
      break;
    }
    case "add-team": {
      if (!organizationId) break;
      const card = actionElement.closest<HTMLElement>(".boCard");
      const teamSelect = card?.querySelector<HTMLSelectElement>(".boAddTeamSelect");
      const countInput = card?.querySelector<HTMLInputElement>(".boAddTeamCount");
      if (teamSelect?.value) {
        if (run(() => BurgDowntime.addTeam(burg.i!, organizationId, teamSelect.value, countInput?.valueAsNumber || 1)))
          update();
      }
      break;
    }
    case "add-room": {
      if (!buildingId) break;
      const card = actionElement.closest<HTMLElement>(".boCard");
      const roomSelect = card?.querySelector<HTMLSelectElement>(".boAddRoomSelect");
      const countInput = card?.querySelector<HTMLInputElement>(".boAddRoomCount");
      if (roomSelect?.value) {
        if (run(() => BurgDowntime.addRoom(burg.i!, buildingId, roomSelect.value, countInput?.valueAsNumber || 1)))
          update();
      }
      break;
    }
    case "toggle-org":
      if (organizationId) {
        const card = actionElement.closest<HTMLElement>(".boCard");
        const body = card?.querySelector<HTMLElement>(".boOrgBody");
        const toggle = card?.querySelector<HTMLElement>(".boOrgToggle");
        const collapsed = !collapsedOrganizations.has(organizationId);
        if (collapsed) collapsedOrganizations.add(organizationId);
        else collapsedOrganizations.delete(organizationId);
        if (card) card.dataset.collapsed = String(collapsed);
        if (body) body.style.display = collapsed ? "none" : "";
        if (toggle) {
          toggle.classList.toggle("icon-down-open", !collapsed);
          toggle.classList.toggle("icon-right-open", collapsed);
          toggle.dataset.tip = collapsed ? t("Expand organization") : t("Collapse organization");
          toggle.setAttribute("aria-expanded", String(!collapsed));
        }
      }
      break;
    case "toggle-building":
      if (buildingId) {
        const card = actionElement.closest<HTMLElement>(".boCard");
        const body = card?.querySelector<HTMLElement>(".boBuildingBody");
        const toggle = card?.querySelector<HTMLElement>(".boBuildingToggle");
        const collapsed = !collapsedBuildings.has(buildingId);
        if (collapsed) collapsedBuildings.add(buildingId);
        else collapsedBuildings.delete(buildingId);
        if (card) card.dataset.collapsed = String(collapsed);
        if (body) body.style.display = collapsed ? "none" : "";
        if (toggle) {
          toggle.classList.toggle("icon-down-open", !collapsed);
          toggle.classList.toggle("icon-right-open", collapsed);
          toggle.dataset.tip = collapsed ? t("Expand building") : t("Collapse building");
          toggle.setAttribute("aria-expanded", String(!collapsed));
        }
      }
      break;
    case "toggle-manager-active": {
      const kind = actionElement.dataset.managerKind as "org" | "building" | undefined;
      const id = actionElement.dataset.managerId;
      const instance = actionElement.dataset.managerInstance;
      if (kind && id && instance && run(() => BurgDowntime.toggleManagerActive(burg.i!, { kind, id }, instance)))
        update();
      break;
    }
    case "remove-manager": {
      const kind = actionElement.dataset.managerKind as "org" | "building" | undefined;
      const id = actionElement.dataset.managerId;
      const instance = actionElement.dataset.managerInstance;
      if (kind && id && instance && run(() => BurgDowntime.removeManager(burg.i!, { kind, id }, instance))) update();
      break;
    }
    case "add-manager": {
      const card = actionElement.closest<HTMLElement>(".boManagersCard");
      const targetSelect = card?.querySelector<HTMLSelectElement>(".boManagerAddTarget");
      const managerSelect = card?.querySelector<HTMLSelectElement>(".boManagerAddSelect");
      const nameInput = card?.querySelector<HTMLInputElement>(".boManagerAddName");
      if (targetSelect?.value && managerSelect?.value) {
        const [kind, id] = targetSelect.value.split("|") as ["org" | "building", string];
        if (run(() => BurgDowntime.addManager(burg.i!, { kind, id }, managerSelect.value, nameInput?.value))) update();
      }
      break;
    }
    case "toggle-org-private":
      if (organizationId) {
        const organization = burg.downtime?.organizations.find(item => item.id === organizationId);
        if (
          organization &&
          run(() => BurgDowntime.updateOrganization(burg.i!, organizationId, { private: !organization.private }))
        )
          update();
      }
      break;
    case "toggle-building-pill":
      if (buildingId) {
        const building = burg.downtime?.buildings.find(item => item.id === buildingId);
        if (building) {
          if (actionElement.dataset.kind === "private") {
            if (run(() => BurgDowntime.updateBuilding(burg.i!, buildingId, { private: !building.private }))) update();
          } else if (run(() => BurgDowntime.updateBuilding(burg.i!, buildingId, { broken: !building.broken })))
            update();
        }
      }
      break;
    case "toggle-room-augment":
      if (buildingId && roomId) {
        const kind = actionElement.dataset.kind as "furnished" | "fortified" | "broken" | undefined;
        if (kind && run(() => BurgDowntime.toggleRoomAugmentation(burg.i!, buildingId, roomId, kind))) update();
      }
      break;
    case "remove-org":
      if (organizationId)
        confirmRemove(() => {
          collapsedOrganizations.delete(organizationId);
          BurgDowntime.removeOrganization(burg.i!, organizationId);
        }, event);
      break;
    case "remove-fate-org":
      if (organizationId)
        confirmRemove(() => {
          collapsedOrganizations.delete(organizationId);
          FateSheets.removeOrganization(burg.i!, organizationId);
        }, event);
      break;
    case "sell-org":
      if (organizationId)
        confirmRemove(() => {
          collapsedOrganizations.delete(organizationId);
          BurgDowntime.removeOrganization(burg.i!, organizationId, { sell: true });
        }, event);
      break;
    case "remove-building":
      if (buildingId)
        confirmRemove(() => {
          collapsedBuildings.delete(buildingId);
          BurgDowntime.removeBuilding(burg.i!, buildingId);
        }, event);
      break;
    case "sell-building":
      if (buildingId)
        confirmRemove(() => {
          collapsedBuildings.delete(buildingId);
          BurgDowntime.removeBuilding(burg.i!, buildingId, { sell: true });
        }, event);
      break;
    case "remove-team":
      if (organizationId && teamId && run(() => BurgDowntime.removeTeam(burg.i!, organizationId, teamId))) update();
      break;
    case "remove-room":
      if (buildingId && roomId && run(() => BurgDowntime.removeRoom(burg.i!, buildingId, roomId))) update();
      break;
  }
}

function onInputEvent(event: Event): void {
  const target = event.target as HTMLElement;
  if (target.id !== "boNewBuildingSearch") return;
  buildingTemplateFilter = (target as HTMLInputElement).value;
  refreshBuildingTemplateOptions();
}

function refreshBuildingTemplateOptions(): void {
  const select = findEl(DIALOG_ID)?.querySelector<HTMLSelectElement>("#boNewBuildingTemplate");
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">${t("Custom building")}</option>${buildingTemplateOptions()}`;
  select.value = current;
}

function onChangeEvent(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  const burg = currentBurg();
  if (!burg) return;
  const organizationId = target.dataset.org;
  const buildingId = target.dataset.building;
  const teamId = target.dataset.team;
  const roomId = target.dataset.room;

  if (target.classList.contains("boOrgNote") && organizationId) {
    run(() => BurgDowntime.updateOrganization(burg.i!, organizationId, { note: target.value }));
    return;
  }
  if (target.classList.contains("boOrgParent") && organizationId) {
    const [burgId, parentId] = target.value.split("|");
    const parent = target.value ? { burgId: +burgId, organizationId: parentId } : null;
    if (run(() => BurgDowntime.updateOrganization(burg.i!, organizationId, { parent }))) update();
    return;
  }
  if (target.classList.contains("boManagerSelect")) {
    const kind = target.dataset.managerKind as "org" | "building" | undefined;
    const id = target.dataset.managerId;
    const instance = target.dataset.managerInstance;
    if (kind && id && instance) {
      if (target.value) {
        run(() => BurgDowntime.updateManager(burg.i!, { kind, id }, instance, { managerId: target.value }));
      } else {
        run(() => BurgDowntime.removeManager(burg.i!, { kind, id }, instance));
      }
      update();
    }
    return;
  }
  if (target.classList.contains("boManagerName")) {
    const kind = target.dataset.managerKind as "org" | "building" | undefined;
    const id = target.dataset.managerId;
    const instance = target.dataset.managerInstance;
    if (kind && id && instance) {
      run(() => BurgDowntime.updateManager(burg.i!, { kind, id }, instance, { customName: target.value }));
    }
    return;
  }
  if (target.classList.contains("boManagerWage")) {
    const kind = target.dataset.managerKind as "org" | "building" | undefined;
    const id = target.dataset.managerId;
    const instance = target.dataset.managerInstance;
    const value = (target as HTMLInputElement).valueAsNumber;
    if (kind && id && instance) {
      const wageGp = Number.isFinite(value) ? value : null;
      if (run(() => BurgDowntime.setManagerWage(burg.i!, { kind, id }, instance, wageGp))) update();
    }
    return;
  }
  if (target.classList.contains("boOrgName") && organizationId) {
    if (run(() => BurgDowntime.updateOrganization(burg.i!, organizationId, { name: target.value }))) update();
    return;
  }
  if (target.classList.contains("boFateOrgName") && organizationId) {
    if (run(() => FateSheets.withOrganization(burg.i!, organizationId, org => FateSheets.setName(org, target.value))))
      update();
    return;
  }
  if (target.classList.contains("boFateOrgParent") && organizationId) {
    const [burgId, parentId] = target.value.split("|");
    const parent = target.value ? { burgId: +burgId, organizationId: parentId } : null;
    if (run(() => FateSheets.setOrganizationParent(burg.i!, organizationId, parent))) update();
    return;
  }
  if (target.classList.contains("boOrgHqSelect") && organizationId) {
    const buildingIds = target.value ? [target.value] : [];
    if (run(() => BurgDowntime.updateOrganization(burg.i!, organizationId, { buildingIds }))) update();
    return;
  }
  if (target.classList.contains("boOrgTreasury") && organizationId) {
    const resource = target.dataset.resource as DowntimeCapitalType | undefined;
    const value = (target as HTMLInputElement).valueAsNumber;
    if (resource && Number.isFinite(value)) {
      run(() => BurgDowntime.setOrganizationTreasury(burg.i!, organizationId, { [resource]: value }));
    }
    return;
  }
  if (target.classList.contains("boTeamCapital") && organizationId && teamId) {
    const output = target.value as DowntimeCapitalType | "private";
    if (run(() => BurgDowntime.setTeamOutput(burg.i!, organizationId, teamId, output))) update();
    return;
  }
  if (target.classList.contains("boTeamUpgrade") && organizationId && teamId) {
    if (target.value && run(() => BurgDowntime.upgradeTeam(burg.i!, organizationId, teamId, target.value))) update();
    return;
  }
  if (target.classList.contains("boBuildingName") && buildingId) {
    if (run(() => BurgDowntime.updateBuilding(burg.i!, buildingId, { name: target.value }))) update();
    return;
  }
  if (target.classList.contains("boVehicleStatus") && buildingId) {
    const status = target.value as BurgVehicleStatus;
    if (run(() => BurgDowntime.setVehicleStatus(burg.i!, buildingId, status))) update();
    return;
  }
  if (target.classList.contains("boRoomCapital") && buildingId && roomId) {
    if (target.value === "") {
      if (run(() => BurgDowntime.setRoomPrivate(burg.i!, buildingId, roomId, false))) update();
    } else {
      const output = target.value as DowntimeCapitalType | "private";
      if (run(() => BurgDowntime.setRoomOutput(burg.i!, buildingId, roomId, output))) update();
    }
    return;
  }
  if (target.classList.contains("boRoomUpgrade") && buildingId && roomId) {
    if (target.value && run(() => BurgDowntime.upgradeRoom(burg.i!, buildingId, roomId, target.value))) update();
    return;
  }
}

function confirmRemove(action: () => void, event: Event): void {
  Dialog.confirm({
    title: t("Remove"),
    message: `${t("Remove this entry?")}<br>${t("This action cannot be reverted")}`,
    confirm: t("Remove"),
    event,
    onConfirm: () => {
      if (run(action)) update();
    }
  });
}

function run(edit: () => void): boolean {
  try {
    edit();
    return true;
  } catch (error) {
    tip(errorText(error), false, "error");
    return false;
  }
}

function organizationCost(organization: BurgOrganization): DowntimeCapitalCost {
  const total = zeroCost();
  for (const team of organization.teams) {
    const definition = getPfTeam(team.teamId);
    if (definition) addCost(total, definition.createCost);
  }
  return total;
}

function buildingCost(building: BurgBuilding): DowntimeCapitalCost {
  const total = zeroCost();
  for (const room of building.rooms) {
    const definition = getPfRoom(room.roomId);
    if (definition) addCost(total, definition.createCost);
    if (room.furnished) {
      const furnishings = getPfRoom("furnishings");
      if (furnishings) addCost(total, furnishings.createCost);
    }
    if (room.fortified) {
      const fortification = getPfRoom("fortification");
      if (fortification) addCost(total, fortification.createCost);
    }
  }
  return total;
}

function addCost(target: DowntimeCapitalCost, cost: DowntimeCapitalCost): void {
  for (const type of CAPITAL_TYPES) target[type] += cost[type];
}

function zeroCost(): DowntimeCapitalCost {
  return { gp: 0, goods: 0, influence: 0, labor: 0, magic: 0 };
}

function formatCost(cost: DowntimeCapitalCost): string {
  const parts: string[] = [];
  if (cost.goods) parts.push(`${cost.goods} G`);
  if (cost.influence) parts.push(`${cost.influence} I`);
  if (cost.labor) parts.push(`${cost.labor} L`);
  if (cost.magic) parts.push(`${cost.magic} M`);
  parts.push(formatGp(cost.gp));
  return parts.join(" · ");
}

function formatGp(value: number): string {
  return `${getMoneySymbol()} ${rn(value, 2)}`;
}

function formatModifiers(modifiers: DowntimeCapitalPool): string {
  const parts = CAPITAL_TYPES.filter(type => modifiers[type] !== 0).map(
    type => `+${modifiers[type]} ${CAPITAL_SHORT[type]}`
  );
  return parts.length ? parts.join(", ") : "—";
}

function buildingArea(building: BurgBuilding): string {
  let min = 0;
  let max = 0;
  for (const room of building.rooms) {
    const definition = getPfRoom(room.roomId);
    if (!definition) continue;
    if (definition.sizeMin !== undefined) min += definition.sizeMin;
    if (definition.sizeMax !== undefined) max += definition.sizeMax;
  }
  return max ? `${min}–${max} ${t("sq.")}` : "";
}

function deltaLabel(
  from: { createCost: DowntimeCapitalCost; timeDays: number },
  to: { createCost: DowntimeCapitalCost; timeDays: number }
): string {
  const delta = zeroCost();
  for (const type of CAPITAL_TYPES) delta[type] = Math.max(0, to.createCost[type] - from.createCost[type]);
  const time = Math.max(0, to.timeDays - from.timeDays);
  return `${formatCost(delta)}${time ? ` · ${time}${t("d")}` : ""}`;
}

export const BurgOrganizationsEditor = { open };
