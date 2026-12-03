// Settlement Editor: a GM-first Urban Grid editor with growth, infrastructure and buildings.
// Opened from the Kingdom Sheet's Settlements tab and the Burg editor.
// Docs: docs/architecture/kingdom-sheet.md

import { COMMODITY_LABELS, MILESTONES, SETTLEMENT_TYPES, SKILL_LABELS } from "@/data/kingmaker";
import { STRUCTURES, type StructureDef } from "@/data/kingmaker-structures";
import {
  downtimeAliasesForKingdom,
  downtimeAliasNamesForKingdom,
  matchesKingdomStructureQuery
} from "@/data/pathfinder-building-aliases";
import { getPfBuilding, PF_BUILDINGS_CATALOG } from "@/data/pathfinder-downtime";
import { BurgDowntime } from "@/model/political/burg-downtime";
import type { Burg } from "@/model/political/burgs-generator";
import { Kingdom, type SettlementActionResult, type SettlementGrowthResult } from "@/model/political/kingdom";
import {
  blockLots,
  buildableBlocks,
  isOvercrowded,
  settlementConsumption,
  settlementGrowth,
  settlementInfluence,
  settlementLevel,
  structureAt,
  structureDef
} from "@/model/political/kingdom-settlements";
import type {
  KingdomSettlement,
  KingdomSheet as KingdomSheetData,
  KingdomStructureInstance,
  SettlementSide
} from "@/types/kingdom";
import { Dialog } from "@/ui/dialog/dialog";
import { tip } from "@/ui/tooltips";
import { escapeHtml } from "@/utils";
import { t } from "@/utils/i18n";
import { ensureEl } from "@/utils/node-utils";

const DIALOG_ID = "settlementEditorDialog";
const SIDES: SettlementSide[] = ["n", "e", "s", "w"];
const SIDE_LABELS: Record<SettlementSide, string> = { n: "North", e: "East", s: "South", w: "West" };

let currentBurgId: number | null = null;
let gridIndex = 0;
let info: string | null = null;
let infraDraft = false;
let buildingFilter = "";
let error: string | null = null;
let result: SettlementActionResult | null = null;
let growthNote: string | null = null;
let notifyChange: (() => void) | undefined;

export const SettlementEditor = { open };

function open(burgId: number, onChange?: () => void): void {
  if (options.app.mode) return;
  const burg = pack.burgs[burgId];
  if (!burg || burg.removed || !burg.state) return;
  if (!Kingdom.get(burg.state)) {
    tip(t("Found a kingdom first"), undefined, undefined, 3000);
    return;
  }

  currentBurgId = burgId;
  gridIndex = 0;
  info = null;
  infraDraft = false;
  buildingFilter = "";
  error = null;
  result = null;
  growthNote = null;
  notifyChange = onChange;

  Dialog.destroy(DIALOG_ID);
  ensureEl("dialogs").insertAdjacentHTML("beforeend", shell());
  Dialog.open(DIALOG_ID, {
    title: t("Settlement — {{name}}", { name: burg.name ?? "" }),
    width: "66em",
    resizable: true,
    position: { my: "center center", at: "center center", of: "svg" },
    onClose: close
  });
  const root = ensureEl(DIALOG_ID);
  root.addEventListener("click", onClick);
  root.addEventListener("change", handleChange);
  root.addEventListener("input", onInput);
  render();
}

function close(): void {
  Dialog.destroy(DIALOG_ID);
  currentBurgId = null;
  info = null;
  infraDraft = false;
  buildingFilter = "";
  notifyChange = undefined;
}

function currentBurg(): Burg | undefined {
  return currentBurgId == null ? undefined : pack.burgs[currentBurgId];
}

function currentSettlement(): KingdomSettlement | undefined {
  const burg = currentBurg();
  if (!burg) return undefined;
  return Kingdom.ensureSettlement(burg.i) ?? undefined;
}

function currentSheet(): KingdomSheetData | undefined {
  const burg = currentBurg();
  return burg?.state ? Kingdom.get(burg.state) : undefined;
}

function render(): void {
  const burg = currentBurg();
  const settlement = currentSettlement();
  const sheet = currentSheet();
  if (!burg || !settlement || !sheet) return;
  if (gridIndex >= settlement.grids.length) gridIndex = 0;
  if (info && info !== "empty" && info !== "rubble" && !settlement.structures.some(instance => instance.id === info)) {
    info = null;
  }
  ensureEl("seHeader").innerHTML = renderHeader(burg, settlement);
  ensureEl("seBody").innerHTML = renderBody(settlement, sheet);
  ensureEl("seFooter").innerHTML = `<button id="seClose">${t("Close")}</button>`;
}

// --- header & sections ---

function renderHeader(burg: Burg, settlement: KingdomSettlement): string {
  const badges = [
    `<span class="seBadge">${t(SETTLEMENT_TYPES[settlement.type].name)}</span>`,
    `<span class="seBadge">${t("Settlement level {{level}}", { level: settlementLevel(settlement) })}</span>`,
    `<span class="seBadge">${t("Consumption {{value}}", { value: settlementConsumption(settlement) })}</span>`,
    `<span class="seBadge">${t("Influence {{value}}", { value: settlementInfluence(settlement) })}</span>`,
    `<span class="seBadge">${t("{{count}} structures", { count: settlement.structures.length })}</span>`
  ];
  if (isOvercrowded(settlement)) badges.push(`<span class="seBadge warn">${t("Overcrowded")}</span>`);
  return `<div class="seHeader">
    <div class="seTitle"><span class="seName">${escapeHtml(burg.name ?? "")}</span><span class="seMuted">${escapeHtml(
      burg.state ? (pack.states[burg.state]?.fullName ?? "") : ""
    )}</span></div>
    <div class="seBadges">${badges.join("")}</div>
  </div>`;
}

function renderBody(settlement: KingdomSettlement, sheet: KingdomSheetData): string {
  return `<div class="seBody">
    <div class="seCard seGrowthCard">${renderGrowthBar(settlement, sheet)}</div>
    ${renderGridTabs(settlement)}
    <div class="seSplit">
      <div class="seLeft">
        ${renderInfrastructure(settlement)}
        ${renderBuildings(settlement)}
      </div>
      <div class="seRight">${renderInfoCard()}</div>
    </div>
    ${renderOutcome()}
  </div>`;
}

function renderGridTabs(settlement: KingdomSettlement): string {
  if (settlement.grids.length < 2) return "";
  return `<div class="seButtons">${settlement.grids
    .map(
      (_grid, index) =>
        `<button type="button" class="seTab${index === gridIndex ? " active" : ""}" data-grid-tab="${index}">${t(
          "Grid {{n}}",
          { n: index + 1 }
        )}</button>`
    )
    .join("")}</div>`;
}

function renderGrowthBar(settlement: KingdomSettlement, sheet: KingdomSheetData): string {
  const growth = settlementGrowth(settlement, sheet.level);
  if (!growth.to) {
    return `<div class="seGrowthBar">
      <div class="seGrowthTitle">${t("Growth")} — ${t(SETTLEMENT_TYPES[settlement.type].name)}</div>
      <div class="seGrowthConditions"><span class="sePill ok">${t("Fully grown")}</span></div>
      <div></div>
    </div>`;
  }
  const target = t(SETTLEMENT_TYPES[growth.to].name);
  const pills = [
    {
      ok: sheet.level >= growth.requiredLevel,
      label: t("Level {{level}}", { level: growth.requiredLevel })
    },
    {
      ok: growth.blocksReady >= growth.requiredBlocks,
      label: t("{{ready}}/{{required}} blocks · {{lots}} lots", {
        ready: growth.blocksReady,
        required: growth.requiredBlocks,
        lots: growth.lotsPerBlock
      })
    },
    { ok: !growth.overcrowded, label: t("Not Overcrowded") }
  ];
  const milestoneId = growth.to === "town" ? "firstTown" : growth.to === "city" ? "firstCity" : "firstMetropolis";
  const milestone = MILESTONES.find(candidate => candidate.id === milestoneId);
  const label = growth.canGrow ? t("Grow") : t("Force Grow");
  return `<div class="seGrowthBar">
    <div class="seGrowthTitle">${t("Growth")} — ${t(SETTLEMENT_TYPES[growth.from].name)} → ${target}</div>
    <div class="seGrowthConditions">${pills
      .map(pill => `<span class="sePill ${pill.ok ? "ok" : "bad"}">${pill.ok ? "✓" : "✗"} ${pill.label}</span>`)
      .join("")}</div>
    <div class="seGrowthAction">
      <button type="button" data-grow>${label}</button>
      ${milestone ? `<span class="seMuted">${t("+{{xp}} XP when the checklist is met", { xp: milestone.xp })}</span>` : ""}
    </div>
  </div>`;
}

// --- infrastructure ---

const INFRASTRUCTURE = STRUCTURES.filter(def => def.lots === 0);
const BUILDINGS = STRUCTURES.filter(def => def.id !== "rubble" && def.lots > 0);

function renderInfrastructure(settlement: KingdomSettlement): string {
  const instances = settlement.structures.filter(
    instance => instance.grid === gridIndex && (structureDef(instance)?.lots ?? 0) === 0
  );
  const rows = instances.length
    ? instances.map(renderInfrastructureRow).join("")
    : `<tr><td></td><td>${t("None")}</td><td>—</td><td></td></tr>`;
  const draft = infraDraft ? renderInfrastructureDraft() : "";
  const grid = settlement.grids[gridIndex];
  return `<div class="seCard">
    <div class="seSectionHead">
      <span class="seSectionTitle">${t("Infrastructure")}</span>
      <button type="button" data-infra-add>+ ${t("Add row")}</button>
    </div>
    ${renderBorders(grid)}
    <table class="seTable seInfrastructure">
      <colgroup><col style="width: 6%" /><col style="width: 44%" /><col style="width: 38%" /><col style="width: 12%" /></colgroup>
      <thead><tr><th></th><th>${t("Structure")}</th><th>${t("Flags")}</th><th></th></tr></thead>
      <tbody>${rows}${draft}</tbody>
    </table>
  </div>`;
}

function renderInfrastructureRow(instance: KingdomStructureInstance): string {
  const def = structureDef(instance);
  const options = infrastructureOptions(instance.structureId);
  const flags = def?.flags?.border
    ? `<select class="seHiddenSelect" data-infra-flags="${instance.id}">${SIDES.map(
        side => `<option value="${side}" ${instance.border === side ? "selected" : ""}>${t(SIDE_LABELS[side])}</option>`
      ).join("")}</select>`
    : `<select class="seHiddenSelect" disabled><option>${t("Grid-wide")}</option></select>`;
  return `<tr>
    <td>${infoButton(instance.id)}</td>
    <td><select class="seHiddenSelect" data-infra-instance="${instance.id}">${options}</select></td>
    <td>${flags}</td>
    <td><button type="button" class="seTrash" data-infra-remove="${instance.id}" data-tip="${t(
      "Remove"
    )}">🗑</button></td>
  </tr>`;
}

function renderInfrastructureDraft(): string {
  const options = `<option value="">${t("Choose structure…")}</option>${infrastructureOptions()}`;
  return `<tr class="seDraft">
    <td><span class="seInfoBtn">ℹ</span></td>
    <td><select id="seInfraDraft" class="seHiddenSelect">${options}</select></td>
    <td><select id="seInfraDraftBorder" class="seHiddenSelect">${SIDES.map(
      side => `<option value="${side}">${t(SIDE_LABELS[side])}</option>`
    ).join("")}</select></td>
    <td><button type="button" class="seTrash" data-infra-draft-cancel>✕</button></td>
  </tr>`;
}

function renderBorders(grid: KingdomSettlement["grids"][number]): string {
  return `<div class="seBorderLine"><b>${t("Borders")}:</b> ${SIDES.map(side => {
    const options = (["land", "water"] as const)
      .map(kind => `<option value="${kind}" ${grid.borders[side] === kind ? "selected" : ""}>${t(kind)}</option>`)
      .join("");
    return `<label>${t(SIDE_LABELS[side])}<select data-border-side="${side}">${options}</select></label>`;
  }).join("")}</div>`;
}

// --- buildings ---

function renderBuildings(settlement: KingdomSettlement): string {
  return `<div class="seCard">
    <div class="seSectionHead">
      <span class="seSectionTitle">${t("Buildings")}</span>
      <input id="seBuildingSearch" class="seSearch" type="search" placeholder="${t("Search buildings")}" value="${escapeHtml(
        buildingFilter
      )}" data-tip="${t("Search by name, including burg organization equivalents")}" />
    </div>
    <div class="seGrid">${Array.from({ length: 9 }, (_, block) => renderBlock(settlement, block)).join("")}</div>
  </div>`;
}

function renderBlock(settlement: KingdomSettlement, block: number): string {
  const withinType = buildableBlocks(settlement.type, gridIndex).includes(block);
  return `<div class="seBlock">
    <div class="seBlockTitle">${t("Block {{n}}", { n: block + 1 })}${
      withinType ? "" : ` <span class="seMuted">${t("beyond the type's blocks")}</span>`
    }</div>
    <div class="seLots">${blockLots(block)
      .map(lot => renderLot(settlement, lot))
      .join("")}</div>
  </div>`;
}

function renderLot(settlement: KingdomSettlement, lot: number): string {
  const value = settlement.grids[gridIndex]?.lots[lot];
  const instance = value && value !== "rubble" ? structureAt(settlement, lot, gridIndex) : undefined;
  const def = instance ? structureDef(instance) : undefined;
  const rubble = value === "rubble";
  const classes = ["seLotCell"];
  if (!value) classes.push("empty");
  else if (rubble) classes.push("rubble");
  else classes.push("occupied");
  const options = buildingOptions(def?.id);
  const rubbleOption = rubble ? `<option value="__rubble" selected>${t("Rubble")}</option>` : "";
  const infoKey = instance?.id ?? "rubble";
  return `<div class="${classes.join(" ")}">
    <select class="seLotSelect" data-building-lot="${lot}"><option value="">${t(
      "Empty"
    )}</option>${rubbleOption}${options}</select>
    ${def || rubble ? infoButton(infoKey) : ""}
  </div>`;
}

// --- info box ---

function infoButton(key: string): string {
  return `<button type="button" class="seInfoBtn" data-info-key="${key}" data-tip="${t("Show details")}">ℹ</button>`;
}

function infoInstance(): KingdomStructureInstance | undefined {
  if (!info || info === "empty" || info === "rubble") return undefined;
  return currentSettlement()?.structures.find(instance => instance.id === info);
}

function infoStructureDef(): StructureDef | undefined {
  const instance = infoInstance();
  if (instance) return structureDef(instance);
  if (!info || info === "empty" || info === "rubble") return undefined;
  return STRUCTURES.find(candidate => candidate.id === info);
}

function renderInfoCard(): string {
  if (!info) {
    return `<div class="seCard seInfoCard"><div class="seInfoTitle">${t("Info")}</div><p class="seMuted">${t(
      "Click on a piece of Infrastructure or Building to see its information."
    )}</p></div>`;
  }
  const def = infoStructureDef();
  const title = info === "empty" ? t("Empty lot") : info === "rubble" ? t("Rubble") : (def?.name ?? t("Info"));
  const body =
    info === "empty"
      ? `<p class="seMuted">${t(
          "Choose a building from the select to place it. Multi-lot buildings need enough free lots in the same block."
        )}</p>`
      : info === "rubble"
        ? `<p class="seMuted">${t(
            "Rubble blocks building until cleared. Choose Empty in the building select to clear it."
          )}</p>`
        : def
          ? renderStructureInfo(def)
          : "";
  const instance = infoInstance();
  return `<div class="seCard seInfoCard"><div class="seInfoTitle">${escapeHtml(title)}</div>${body}${
    instance ? renderDowntimeLink(instance) : ""
  }</div>`;
}

function renderStructureInfo(def: StructureDef): string {
  const upgradesFrom = (def.upgradeFrom ?? [])
    .map(upgradeId => STRUCTURES.find(candidate => candidate.id === upgradeId)?.name)
    .filter(Boolean)
    .join(", ");
  const upgradesTo = (def.upgradeTo ?? [])
    .map(upgradeId => STRUCTURES.find(candidate => candidate.id === upgradeId)?.name)
    .filter(Boolean)
    .join(", ");
  const rows: [string, string][] = [
    [t("Level"), String(def.level)],
    [t("Traits"), def.traits.map(trait => trait[0].toUpperCase() + trait.slice(1)).join(", ")],
    [t("Lots"), def.lots ? String(def.lots) : t("None")],
    [t("Cost"), costLabel(def.cost)],
    [
      t("Construction"),
      `${def.construction.skills.map(skill => t(SKILL_LABELS[skill])).join("/")} (${t(
        def.construction.rank
      )}) · ${t("DC {{dc}}", { dc: def.construction.dc })}`
    ],
    [
      t("Item bonus"),
      def.itemBonus
        ? `${t("+{{bonus}} to {{targets}}", { bonus: def.itemBonus.bonus, targets: def.itemBonus.targets })}`
        : "—"
    ],
    [t("Effects"), def.effects],
    [
      t("Upgrade"),
      [upgradesFrom ? `${t("from")} ${upgradesFrom}` : "", upgradesTo ? `${t("to")} ${upgradesTo}` : ""]
        .filter(Boolean)
        .join(" · ") || "—"
    ]
  ];
  const aliasNames = downtimeAliasNamesForKingdom(def.id);
  if (aliasNames.length) rows.push([t("Burg organizations"), aliasNames.join(", ")]);
  return `<div class="seInfoGrid">${rows
    .map(([label, value]) => `<div class="seInfoLabel">${label}</div><div>${escapeHtml(value)}</div>`)
    .join("")}</div>`;
}

function renderDowntimeLink(instance: KingdomStructureInstance): string {
  const buildings = currentBurg()?.downtime?.buildings ?? [];
  const linked = instance.downtimeBuildingId ?? "";
  const def = structureDef(instance);
  const existingOptions = buildings
    .map(building => {
      const template = building.templateId ? getPfBuilding(building.templateId) : undefined;
      const label = template && template.name !== building.name ? `${building.name} (${template.name})` : building.name;
      return `<option value="${building.id}" ${building.id === linked ? "selected" : ""}>${escapeHtml(label)}</option>`;
    })
    .join("");
  const templateIds = def
    ? [...new Set([...(PF_BUILDINGS_CATALOG[def.id] ? [def.id] : []), ...downtimeAliasesForKingdom(def.id)])]
    : [];
  const templateOptions = templateIds
    .map(id => {
      const template = PF_BUILDINGS_CATALOG[id];
      return template ? `<option value="template:${id}">${escapeHtml(template.name)}</option>` : "";
    })
    .join("");
  const options = `<option value="">${t("None")}</option>${
    existingOptions ? `<optgroup label="${t("Existing buildings")}">${existingOptions}</optgroup>` : ""
  }${templateOptions ? `<optgroup label="${t("Create from template")}">${templateOptions}</optgroup>` : ""}`;
  const missing =
    linked && !buildings.some(building => building.id === linked)
      ? `<span class="seMuted">${t("Missing burg building")}</span>`
      : "";
  return `<div class="seLinkRow"><label>${t("Burg building")}<select data-link-building="${instance.id}">${options}</select></label>${missing}</div>`;
}

// --- handlers ---

function onClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  const burg = currentBurg();
  if (!burg) return;

  if (target.closest("#seClose")) {
    Dialog.close(DIALOG_ID);
    return;
  }
  const gridTab = target.closest<HTMLElement>("[data-grid-tab]")?.dataset.gridTab;
  if (gridTab) {
    gridIndex = Number(gridTab);
    info = null;
    infraDraft = false;
    render();
    return;
  }
  const infoKey = target.closest<HTMLElement>("[data-info-key]")?.dataset.infoKey;
  if (infoKey) {
    info = infoKey;
    render();
    return;
  }
  if (target.closest("[data-infra-add]")) {
    infraDraft = true;
    render();
    return;
  }
  if (target.closest("[data-infra-draft-cancel]")) {
    infraDraft = false;
    render();
    return;
  }
  const removeId = target.closest<HTMLElement>("[data-infra-remove]")?.dataset.infraRemove;
  if (removeId) {
    apply(Kingdom.demolishStructure(burg.i, removeId));
    return;
  }
  if (target.closest("[data-grow]")) {
    apply(Kingdom.growSettlement(burg.i));
    if (currentSettlement() && gridIndex >= currentSettlement()!.grids.length) gridIndex = 0;
  }
}

function handleChange(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  const burg = currentBurg();
  if (!burg) return;

  const borderSide = target.dataset.borderSide as SettlementSide | undefined;
  if (borderSide) {
    const failure = Kingdom.setBorder(burg.i, gridIndex, borderSide, target.value as "land" | "water");
    if (failure) tip(failure, undefined, undefined, 3000);
    notifyChange?.();
    render();
    return;
  }

  if (target.id === "seInfraDraft" && target.value) {
    const border =
      (ensureEl(DIALOG_ID).querySelector<HTMLSelectElement>("#seInfraDraftBorder")?.value as
        | SettlementSide
        | undefined) ?? "n";
    infraDraft = false;
    apply(Kingdom.buildStructure(burg.i, target.value, { grid: gridIndex, border }));
    return;
  }

  const infraId = target.dataset.infraInstance;
  if (infraId) {
    const instance = currentSettlement()?.structures.find(candidate => candidate.id === infraId);
    if (!instance || target.value === instance.structureId) return;
    const border = instance.border ?? "n";
    Kingdom.demolishStructure(burg.i, infraId);
    apply(Kingdom.buildStructure(burg.i, target.value, { grid: gridIndex, border }));
    return;
  }

  const infraFlags = target.dataset.infraFlags;
  if (infraFlags) {
    const failure = Kingdom.setStructureBorder(burg.i, infraFlags, target.value as SettlementSide);
    if (failure) tip(failure, undefined, undefined, 3000);
    notifyChange?.();
    render();
    return;
  }

  const linkInstance = target.dataset.linkBuilding;
  if (linkInstance) {
    let buildingId = target.value || null;
    if (buildingId?.startsWith("template:")) {
      const templateId = buildingId.slice("template:".length);
      const instance = currentSettlement()?.structures.find(candidate => candidate.id === linkInstance);
      const name = instance ? structureDef(instance)?.name : undefined;
      try {
        buildingId = BurgDowntime.addBuilding(burg.i, { templateId, name }).id;
      } catch {
        tip(t("Cannot create the burg building"), undefined, undefined, 3000);
        render();
        return;
      }
    }
    const failure = Kingdom.linkStructureToDowntimeBuilding(burg.i, linkInstance, buildingId);
    if (failure) tip(failure, undefined, undefined, 3000);
    notifyChange?.();
    render();
    return;
  }

  const buildingLot = target.dataset.buildingLot;
  if (buildingLot) {
    if (target.value === "__rubble") return;
    apply(Kingdom.setStructureAt(burg.i, gridIndex, Number(buildingLot), target.value || null));
  }
}

function onInput(event: Event): void {
  const target = event.target as HTMLElement;
  if (target.id !== "seBuildingSearch") return;
  buildingFilter = (target as HTMLInputElement).value;
  filterBuildingSelects(buildingFilter);
}

function filterBuildingSelects(query: string): void {
  document.querySelectorAll<HTMLSelectElement>(`#${DIALOG_ID} [data-building-lot]`).forEach(select => {
    const selected = select.value;
    const rubble = selected === "__rubble";
    select.innerHTML = `<option value="">${t("Empty")}</option>${
      rubble ? `<option value="__rubble" selected>${t("Rubble")}</option>` : ""
    }${buildingOptions(selected && !rubble ? selected : undefined, query)}`;
    select.value = selected;
  });
}

function apply(response: string | SettlementActionResult | SettlementGrowthResult): void {
  if (typeof response === "string") {
    error = response;
    result = null;
    growthNote = null;
  } else if ("to" in response) {
    error = null;
    result = null;
    growthNote = t("The settlement grew to {{type}} (+{{xp}} XP).", {
      type: t(SETTLEMENT_TYPES[response.to].name),
      xp: response.xp
    });
  } else {
    error = null;
    result = response;
    growthNote = null;
  }
  notifyChange?.();
  render();
}

function renderOutcome(): string {
  if (error) return `<div class="seOutcome seError">${escapeHtml(error)}</div>`;
  if (growthNote) return `<div class="seOutcome">${escapeHtml(growthNote)}</div>`;
  if (!result) return "";
  const applied = result.applied.length ? `<span class="seMuted">${escapeHtml(result.applied.join(", "))}</span>` : "";
  return `<div class="seOutcome"><b>${escapeHtml(result.name)}</b> ${applied}</div>`;
}

// --- options & labels ---

function infrastructureOptions(selectedId?: string): string {
  return groupOptions(INFRASTRUCTURE, selectedId);
}

function buildingOptions(selectedId?: string, query = buildingFilter): string {
  const search = query.trim().toLowerCase();
  const defs = search
    ? BUILDINGS.filter(def => def.id === selectedId || matchesKingdomStructureQuery(def.id, search))
    : BUILDINGS;
  return groupOptions(defs, selectedId);
}

function groupOptions(defs: readonly StructureDef[], selectedId?: string): string {
  const groups = [
    { id: "building", label: "Building", defs: [] as StructureDef[] },
    { id: "yard", label: "Yard", defs: [] as StructureDef[] },
    { id: "infrastructure", label: "Infrastructure", defs: [] as StructureDef[] }
  ];
  for (const def of defs) {
    const key = def.traits.includes("infrastructure")
      ? "infrastructure"
      : def.traits.includes("yard")
        ? "yard"
        : "building";
    groups.find(group => group.id === key)!.defs.push(def);
  }
  return groups
    .filter(group => group.defs.length)
    .map(
      group =>
        `<optgroup label="${t(group.label)}">${group.defs
          .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
          .map(
            def =>
              `<option value="${def.id}" ${def.id === selectedId ? "selected" : ""}>${escapeHtml(
                t("{{name}} (lvl {{level}})", { name: def.name, level: def.level })
              )}</option>`
          )
          .join("")}</optgroup>`
    )
    .join("");
}

function costLabel(cost: StructureDef["cost"]): string {
  const parts = [`${cost.rp} RP`];
  for (const commodity of ["lumber", "luxuries", "ore", "stone"] as const) {
    const amount = cost[commodity] ?? 0;
    if (amount) parts.push(`${amount} ${t(COMMODITY_LABELS[commodity])}`);
  }
  return parts.join(", ");
}

function shell(): string {
  return `<div id="${DIALOG_ID}" class="dialog">
    <style>
      #${DIALOG_ID} { width: 0; min-width: 100%; max-width: 100%; overflow-x: hidden; background-color: var(--bg-dialogs, #fafafa); box-sizing: border-box; }
      #${DIALOG_ID} > div { width: auto; }
      #${DIALOG_ID} .seHeader { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.4em 1em; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; }
      #${DIALOG_ID} .seTitle { display: flex; align-items: baseline; gap: 0.6em; min-width: 0; }
      #${DIALOG_ID} .seName { font-weight: 700; color: #000; font-size: 1.1em; }
      #${DIALOG_ID} .seBadges { display: flex; flex-wrap: wrap; gap: 0.35em; justify-content: flex-end; }
      #${DIALOG_ID} .seBadge { border: 1px solid #d4d4d4; border-radius: 1em; padding: 0 0.55em; background: #f7f7f7; font-size: 0.88em; white-space: nowrap; }
      #${DIALOG_ID} .seBadge.warn { color: #8a5a00; border-color: #ffcc80; background: #fff3e0; }
      #${DIALOG_ID} .seBody { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
      #${DIALOG_ID} .seMuted { opacity: 0.7; font-size: 0.9em; }
      #${DIALOG_ID} .seGrowthBar { display: grid; grid-template-columns: minmax(12em, auto) minmax(0, 1fr) auto; gap: 0.6em; align-items: center; width: 100%; }
      #${DIALOG_ID} .seGrowthTitle { font-weight: bold; }
      #${DIALOG_ID} .seGrowthConditions { display: flex; flex-wrap: wrap; gap: 0.3em; }
      #${DIALOG_ID} .sePill { border: 1px solid; border-radius: 1em; padding: 0 0.55em; font-size: 0.85em; white-space: nowrap; }
      #${DIALOG_ID} .sePill.ok { color: #2e7d32; border-color: #a5d6a7; background: #e8f5e9; }
      #${DIALOG_ID} .sePill.bad { color: #b71c1c; border-color: #ef9a9a; background: #ffebee; }
      #${DIALOG_ID} .seGrowthAction { display: flex; align-items: center; gap: 0.5em; justify-content: flex-end; text-align: right; }
      #${DIALOG_ID} .seCard { border: 1px solid #d4d4d4; border-radius: 4px; background: #fff; padding: 6px 8px; min-width: 0; box-sizing: border-box; }
      #${DIALOG_ID} .seGrowthCard { width: 100%; }
      #${DIALOG_ID} .seSplit { display: flex; gap: 8px; align-items: flex-start; width: 100%; min-width: 0; }
      #${DIALOG_ID} .seLeft { flex: 1 1 auto; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
      #${DIALOG_ID} .seRight { flex: 0 0 20em; width: 20em; max-width: 20em; min-width: 0; }
      #${DIALOG_ID} .seInfoCard { position: sticky; top: 0; max-height: calc(85vh - 14em); overflow-y: auto; }
      #${DIALOG_ID} .seSectionHead { display: flex; align-items: center; justify-content: space-between; gap: 0.5em; }
      #${DIALOG_ID} .seSectionTitle { font-weight: bold; }
      #${DIALOG_ID} .seSearch { width: 15em; max-width: 55%; font-size: 0.85em; font-weight: normal; }
      #${DIALOG_ID} .seTable { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; margin: 0.25em 0; }
      #${DIALOG_ID} .seTable th { text-align: left; font-size: 0.82em; font-weight: 600; opacity: 0.8; padding: 0 0.3em; line-height: 1.7em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #${DIALOG_ID} .seTable td { border-top: 1px solid #d4d4d4; padding: 0 0.3em; font-size: 0.9em; line-height: 1.6em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #${DIALOG_ID} .seTable select { width: 100%; max-width: none; min-width: 0; appearance: none; border: 0; background: none; padding: 0; margin: 0; font: inherit; line-height: inherit; color: inherit; cursor: pointer; }
      #${DIALOG_ID} .seHiddenSelect { border: 0; background: none; padding: 0; }
      #${DIALOG_ID} .seBorderLine { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3em 0.8em; font-size: 0.85em; margin: 2px 0 4px; }
      #${DIALOG_ID} .seBorderLine label { display: flex; align-items: center; gap: 0.25em; }
      #${DIALOG_ID} .seBorderLine select { max-width: 6em; }
      #${DIALOG_ID} .seGrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; margin-top: 4px; }
      #${DIALOG_ID} .seBlock { border: 1px solid #d4d4d4; border-radius: 3px; padding: 3px; background: #fcfcfc; min-width: 0; }
      #${DIALOG_ID} .seBlockTitle { font-size: 0.78em; font-weight: 600; opacity: 0.85; margin-bottom: 2px; }
      #${DIALOG_ID} .seLots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px; }
      #${DIALOG_ID} .seLotCell { position: relative; display: flex; align-items: center; border: 1px solid #d4d4d4; border-radius: 2px; background: #fff; min-height: 2.1em; min-width: 0; }
      #${DIALOG_ID} .seLotCell.empty { border-style: dashed; background: #fcfcfc; }
      #${DIALOG_ID} .seLotCell.occupied { background: #f5f9ff; }
      #${DIALOG_ID} .seLotCell.rubble { background: #eeeeee; font-style: italic; }
      #${DIALOG_ID} .seLotSelect { width: 100%; min-width: 0; appearance: none; border: 0; background: transparent; padding: 2px 1.1em 2px 3px; font-size: 0.75em; line-height: 1.2; color: inherit; cursor: pointer; text-overflow: ellipsis; }
      #${DIALOG_ID} .seLotCell .seInfoBtn { position: absolute; right: 1px; top: 0; font-size: 0.8em; }
      #${DIALOG_ID} .seInfoBtn { border: 0; background: none; padding: 0 0.15em; cursor: pointer; color: #4a90d9; font-weight: bold; }
      #${DIALOG_ID} .seTrash { border: 0; background: none; padding: 0; cursor: pointer; color: #b71c1c; font-size: 1.05em; }
      #${DIALOG_ID} .seDraft td { background: #fffde7; }
      #${DIALOG_ID} .seOutcome { border-left: 3px solid #4a90d9; background: #f7fbff; padding: 4px 8px; font-size: 0.9em; }
      #${DIALOG_ID} .seError { border-left-color: #b71c1c; background: #fff5f5; }
      #${DIALOG_ID} .seInfoTitle { font-weight: bold; margin-bottom: 4px; }
      #${DIALOG_ID} .seInfoGrid { display: grid; grid-template-columns: 8em minmax(0, 1fr); gap: 1px 8px; font-size: 0.9em; }
      #${DIALOG_ID} .seInfoLabel { font-weight: 600; opacity: 0.8; }
      #${DIALOG_ID} .seLinkRow { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3em 0.5em; margin-top: 6px; padding-top: 6px; border-top: 1px solid #e0e0e0; font-size: 0.9em; }
      #${DIALOG_ID} .seLinkRow label { display: flex; align-items: center; gap: 0.3em; min-width: 0; }
      #${DIALOG_ID} .seLinkRow select { max-width: 13em; min-width: 0; }
      #${DIALOG_ID} .seButtons { display: flex; flex-wrap: wrap; gap: 0.4em; align-items: center; margin: 0.2em 0; }
      #${DIALOG_ID} .seTab { border: 1px solid #d4d4d4; background: #f7f7f7; padding: 1px 8px; cursor: pointer; }
      #${DIALOG_ID} .seTab.active { background: #e3e3e3; font-weight: bold; }
      #${DIALOG_ID} .seFooter { display: flex; justify-content: flex-end; margin-top: 8px; }
      @media (max-width: 760px) {
        #${DIALOG_ID} .seGrowthBar { grid-template-columns: minmax(0, 1fr); }
        #${DIALOG_ID} .seSplit { flex-direction: column; }
        #${DIALOG_ID} .seRight { flex: 1 1 auto; width: 100%; max-width: none; }
      }
    </style>
    <div id="seHeader"></div>
    <div id="seBody"></div>
    <div id="seFooter" class="seFooter"></div>
  </div>`;
}
