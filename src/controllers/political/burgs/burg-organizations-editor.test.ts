// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BurgDowntime } from "@/model/political/burg-downtime";
import type { Burg } from "@/model/political/burgs-generator";
import { Dialog } from "@/ui/dialog/dialog";
import { BurgOrganizationsEditor } from "./burg-organizations-editor";

const DIALOG_ID = "burgOrganizationsDialog";

let burg: Burg;
let onChange = vi.fn<() => void>();

function open(): void {
  BurgOrganizationsEditor.open(1, onChange);
}

function dialog(): HTMLElement {
  return document.querySelector<HTMLElement>(`#${DIALOG_ID}`)!;
}

function click(selector: string): void {
  dialog().querySelector<HTMLElement>(selector)!.click();
}

function setValue(selector: string, value: string, event = "change"): void {
  const element = dialog().querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
  element.value = value;
  element.dispatchEvent(new Event(event, { bubbles: true }));
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = `<div id="dialogs"></div><div id="burgDowntimeSummary"></div>`;
  vi.stubGlobal("options", { app: { mode: null }, map: { units: { money: { unit: "gold" } } } });
  burg = { i: 1, cell: 1, x: 0, y: 0, name: "Aelor" };
  vi.stubGlobal("pack", { burgs: [{ i: 0 }, burg] });
  onChange = vi.fn<() => void>();
});

afterEach(() => {
  if (Dialog.isOpen(DIALOG_ID)) Dialog.close(DIALOG_ID);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("BurgOrganizationsEditor", () => {
  it("opens with the three tabs and empty states", () => {
    open();

    expect(dialog()).not.toBeNull();
    expect(dialog().querySelector<HTMLElement>(".tabBtn.active")?.dataset.tab).toBe("organizations");
    expect(dialog().textContent).toContain("No organizations in this burg");
    expect(dialog().textContent).toContain("No buildings in this burg");
    expect(dialog().querySelector(".boPanels")).not.toBeNull();
  });

  it("creates an organization from a template without an HQ selector", () => {
    open();
    expect(dialog().querySelector("#boNewOrgHq")).toBeNull();
    setValue("#boNewOrgName", "Dockside Cutpurses", "input");
    setValue("#boNewOrgTemplate", "thieves_guild");
    click('[data-action="create-org"]');

    const organization = burg.downtime!.organizations[0];
    expect(organization.name).toBe("Dockside Cutpurses");
    expect(organization.teams).toHaveLength(5);
    expect(organization.buildingIds).toEqual([]);
    expect(burg.downtime!.buildings).toEqual([]);
    expect(dialog().textContent).toContain("Output halved");
    expect(dialog().querySelectorAll(`.boCard[data-org="${organization.id}"] .boTeamTable tbody tr`)).toHaveLength(5);
    const summary = dialog().querySelector("#boSummary")!.textContent!;
    expect(summary).toContain("1 Orgs");
    expect(summary).not.toContain("gp/day");
    expect(onChange).toHaveBeenCalled();
  });

  it("collapses and expands an organization card", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    open();
    const card = () => dialog().querySelector<HTMLElement>(`.boCard[data-org="${organization.id}"]`)!;
    expect(card().dataset.collapsed).toBe("false");
    expect(card().querySelector(".boOrgMeta .icon-user")).not.toBeNull();
    expect(card().querySelector(".boOrgMeta")!.textContent).toContain("25 people");
    expect(card().querySelector(".boOrgFacts")!.textContent).toContain("Cost:");
    expect(card().querySelector(".boOrgFacts")!.textContent).not.toContain("Take 10");
    expect(card().querySelector(".boOrgFacts")!.textContent).not.toContain("Headcount");
    expect(card().querySelector<HTMLElement>(".boOrgBody")!.getAttribute("style")).not.toContain("display: none");

    click(`button[data-action="toggle-org"][data-org="${organization.id}"]`);
    expect(card().dataset.collapsed).toBe("true");
    expect(card().querySelector<HTMLElement>(".boOrgBody")!.getAttribute("style")).toContain("display: none");

    click(`button[data-action="toggle-org"][data-org="${organization.id}"]`);
    expect(card().dataset.collapsed).toBe("false");
    expect(card().querySelector<HTMLElement>(".boOrgBody")!.getAttribute("style")).not.toContain("display: none");

    click(`button[data-action="toggle-org-private"][data-org="${organization.id}"]`);
    expect(organization.private).toBe(true);
  });

  it("links an existing building and removes the halved-team penalty", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    open();

    expect(dialog().textContent).toContain("Output halved");

    const select = dialog().querySelector<HTMLSelectElement>(`.boOrgHqSelect[data-org="${organization.id}"]`)!;
    select.value = building.id;
    select.dispatchEvent(new Event("change", { bubbles: true }));

    expect(organization.buildingIds).toEqual([building.id]);
    expect(BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).hasBuilding).toBe(true);
    expect(dialog().textContent).not.toContain("Output halved");
  });

  it("constructs a building from a template and expands its rooms", () => {
    open();
    setValue("#boNewBuildingName", "The Rusty Anchor", "input");
    setValue("#boNewBuildingTemplate", "tavern");
    click('[data-action="create-building"]');

    const building = burg.downtime!.buildings[0];
    expect(building.name).toBe("The Rusty Anchor");
    expect(building.rooms).toHaveLength(5);
    expect(
      dialog().querySelector<HTMLInputElement>(`.boCard[data-building="${building.id}"] .boBuildingName`)!.value
    ).toBe("The Rusty Anchor");
    expect(dialog().querySelectorAll(`.boCard[data-building="${building.id}"] tbody tr`)).toHaveLength(5);
  });

  it("filters building templates by their own or the kingdom structure name", () => {
    open();
    const search = dialog().querySelector<HTMLInputElement>("#boNewBuildingSearch")!;
    search.value = "General Store";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    let options = [...dialog().querySelectorAll<HTMLOptionElement>("#boNewBuildingTemplate option")].map(o => o.value);
    expect(options).toContain("shop");
    expect(options).not.toContain("tavern");

    search.value = "Tavern, Luxury";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    options = [...dialog().querySelectorAll<HTMLOptionElement>("#boNewBuildingTemplate option")].map(o => o.value);
    expect(options).toContain("tavern");
    expect(options).not.toContain("shop");
  });

  it("names the kingdom equivalent and shows linked kingdom structures", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "shop" });
    burg.kingdom = {
      type: "village",
      grids: [],
      structures: [
        {
          id: "s1",
          structureId: "generalStore",
          grid: 0,
          lots: [0],
          builtTurn: 1,
          downtimeBuildingId: building.id
        }
      ]
    };
    open();

    const card = dialog().querySelector<HTMLElement>(`.boCard[data-building="${building.id}"]`)!;
    expect(card.textContent).toContain("Kingdom: General Store");
    expect(card.textContent).toContain("Kingdom structure: General Store");
  });

  it("constructs a mobile building and changes its status", () => {
    open();
    const groups = Array.from(
      dialog().querySelectorAll<HTMLOptGroupElement>("#boNewBuildingTemplate optgroup"),
      group => group.label
    );
    expect(groups).toEqual(expect.arrayContaining(["Structures", "Ships", "Caravans"]));

    setValue("#boNewBuildingTemplate", "sailing_ship");
    click('[data-action="create-building"]');
    const ship = burg.downtime!.buildings[0];
    expect(ship.vehicle).toEqual({ kind: "ship", status: "docked" });
    expect(dialog().textContent).toContain("Ship");

    click('.tabBtn[data-tab="buildings"]');
    setValue(`.boVehicleStatus[data-building="${ship.id}"]`, "traveling");
    expect(ship.vehicle?.status).toBe("traveling");
  });

  it("upgrades a team and a room from their selects", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    open();

    const cutpurses = organization.teams.find(team => team.teamId === "cutpurses")!;
    setValue(`.boTeamUpgrade[data-team="${cutpurses.id}"]`, "robbers");
    expect(cutpurses.teamId).toBe("robbers");
    expect(dialog().textContent).toContain("Robbers");

    setValue(`.boRoomUpgrade[data-room="${garden.id}"]`, "greenhouse");
    expect(garden.roomId).toBe("greenhouse");
    expect(dialog().textContent).toContain("Greenhouse");
  });

  it("adds teams and rooms from the card footers", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    const building = BurgDowntime.addBuilding(1, {});
    open();

    setValue(`.boCard[data-org="${organization.id}"] .boAddTeamSelect`, "soldiers");
    click(`[data-action="add-team"][data-org="${organization.id}"]`);
    expect(organization.teams).toHaveLength(1);
    expect(organization.teams[0].teamId).toBe("soldiers");

    setValue(`.boCard[data-building="${building.id}"] .boAddRoomSelect`, "garden");
    click(`[data-action="add-room"][data-building="${building.id}"]`);
    expect(building.rooms).toHaveLength(1);
    expect(building.rooms[0].roomId).toBe("garden");
  });

  it("toggles room Furnishings and changes a team capital output", () => {
    const organization = BurgDowntime.addOrganization(1, {});
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    const acolyte = BurgDowntime.addTeam(1, organization.id, "acolyte")[0];
    open();

    click(`button.boRoomFurnished[data-room="${garden.id}"]`);
    expect(garden.furnished).toBe(true);
    expect(dialog().querySelector(`button.boRoomFurnished[data-room="${garden.id}"]`)!.classList).toContain("active");

    setValue(`.boTeamCapital[data-team="${acolyte.id}"]`, "influence");
    expect(acolyte.targetCapital).toBe("influence");
  });

  it("excludes teams and rooms whose output is private", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const building = BurgDowntime.addBuilding(1, {});
    const garden = BurgDowntime.addRoom(1, building.id, "garden")[0];
    const cutpurses = organization.teams.find(team => team.teamId === "cutpurses")!;
    open();

    setValue(`.boTeamCapital[data-team="${cutpurses.id}"]`, "private");
    expect(cutpurses.private).toBe(true);
    expect(
      BurgDowntime.calculateOrganizationBreakdown(burg, organization.id).contributions.some(
        item => item.sourceId === cutpurses.id
      )
    ).toBe(false);

    setValue(`.boRoomCapital[data-room="${garden.id}"]`, "private");
    expect(garden.private).toBe(true);
    expect(
      BurgDowntime.calculateBuildingBreakdown(burg, building.id).contributions.some(item => item.sourceId === garden.id)
    ).toBe(false);
  });

  it("collapses buildings and toggles building pills", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "tavern" });
    open();
    click('.tabBtn[data-tab="buildings"]');
    const card = () => dialog().querySelector<HTMLElement>(`.boCard[data-building="${building.id}"]`)!;
    expect(card().dataset.collapsed).toBe("false");

    click(`button[data-action="toggle-building"][data-building="${building.id}"]`);
    expect(card().dataset.collapsed).toBe("true");
    expect(card().querySelector<HTMLElement>(".boBuildingBody")!.getAttribute("style")).toContain("display: none");

    click(`button[data-action="toggle-building"][data-building="${building.id}"]`);
    expect(card().dataset.collapsed).toBe("false");

    click(`button[data-action="toggle-building-pill"][data-kind="private"][data-building="${building.id}"]`);
    expect(building.private).toBe(true);
    click(`button[data-action="toggle-building-pill"][data-kind="broken"][data-building="${building.id}"]`);
    expect(building.broken).toBe(true);
  });

  it("edits an organization note and parent", () => {
    const parentBurg = { i: 2, cell: 2, x: 0, y: 0, name: "Oakhaven" } as Burg;
    (pack.burgs as Burg[]).push(parentBurg);
    const parent = BurgDowntime.addOrganization(2, { name: "Parent Guild" });
    const organization = BurgDowntime.addOrganization(1, { name: "Child Guild" });
    open();

    const note = dialog().querySelector<HTMLTextAreaElement>(`.boOrgNote[data-org="${organization.id}"]`)!;
    note.value = "A quiet front for the guild";
    note.dispatchEvent(new Event("change", { bubbles: true }));
    expect(organization.note).toBe("A quiet front for the guild");

    const select = dialog().querySelector<HTMLSelectElement>(`.boOrgParent[data-org="${organization.id}"]`)!;
    const option = Array.from(select.options).find(item => item.value === `2|${parent.id}`)!;
    expect(option.textContent).toContain("Parent Guild - Oakhaven");
    select.value = option.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(organization.parent).toEqual({ burgId: 2, organizationId: parent.id });
  });

  it("adds, pays, toggles and removes multiple organization managers", () => {
    const organization = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    open();

    setValue(".boManagerAddTarget", `org|${organization.id}`);
    setValue(".boManagerAddSelect", "innkeeper");
    setValue(".boManagerAddName", "Marta", "input");
    click(`[data-action="add-manager"][data-org="${organization.id}"]`);
    setValue(".boManagerAddSelect", "steward");
    click(`[data-action="add-manager"][data-org="${organization.id}"]`);

    expect(organization.managers).toHaveLength(2);
    expect(organization.managers?.[0]).toMatchObject({ managerId: "innkeeper", customName: "Marta", active: true });
    expect(dialog().querySelectorAll(".boManagersTable tbody tr")).toHaveLength(2);
    expect(dialog().querySelector(".boManagersTable")!.textContent).toContain("Protected (14d)");

    const first = organization.managers![0];
    setValue(`.boManagerWage[data-manager-instance="${first.id}"]`, "1");
    expect(organization.managers?.[0].wageGp).toBe(1);

    click(`button[data-action="toggle-manager-active"][data-manager-instance="${first.id}"]`);
    expect(organization.managers?.[0].active).toBe(false);
    expect(dialog().querySelector(".boManagersTable")!.textContent).toContain("Inactive");

    click(`button[data-action="remove-manager"][data-manager-instance="${first.id}"]`);
    expect(organization.managers).toHaveLength(1);
    const remaining = organization.managers![0];
    click(`button[data-action="remove-manager"][data-manager-instance="${remaining.id}"]`);
    expect(organization.managers).toBeUndefined();
  });

  it("has only the organizations and buildings tabs", () => {
    open();
    expect(dialog().querySelectorAll(".tabBtn")).toHaveLength(2);

    click('.tabBtn[data-tab="buildings"]');
    expect(dialog().querySelector<HTMLElement>('.tabPanel[data-panel="buildings"]')!.style.display).toBe("block");
    expect(dialog().querySelector<HTMLElement>('.tabPanel[data-panel="organizations"]')!.style.display).toBe("none");
  });

  it("edits an organization treasury and shows non-gp Take 10 income", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "guildhall" });
    const organization = BurgDowntime.addOrganization(1, {
      templateId: "thieves_guild",
      buildingIds: [building.id]
    });
    for (const teamId of ["soldiers", "robbers", "scofflaws"]) {
      const team = organization.teams.find(item => item.teamId === teamId)!;
      BurgDowntime.setTeamOutput(1, organization.id, team.id, "influence");
    }
    open();

    const treasuryInputs = dialog().querySelectorAll<HTMLInputElement>(
      `.boCard[data-org="${organization.id}"] .boOrgTreasury`
    );
    expect(treasuryInputs).toHaveLength(5);

    const teamsRow = dialog().querySelector<HTMLElement>(
      `.boCard[data-org="${organization.id}"] .boIncomeCard tbody tr`
    )!;
    expect(teamsRow.children[2].textContent).toContain("2 Inf");

    setValue(`.boOrgTreasury[data-resource="gp"]`, "12");
    expect(organization.treasury?.gp).toBe(12);
  });

  it("lists team and building income and room capacity", () => {
    const building = BurgDowntime.addBuilding(1, { templateId: "barracks" });
    const organization = BurgDowntime.addOrganization(1, {
      templateId: "thieves_guild",
      buildingIds: [building.id]
    });
    const bunks = building.rooms.find(room => room.roomId === "bunks")!;
    open();

    const income = dialog().querySelector(`.boCard[data-org="${organization.id}"] .boIncomeCard`)!;
    expect(income.textContent).toContain("Teams");
    expect(income.textContent).toContain(building.name);
    expect(income.textContent).toContain("Take 10 (day)");
    expect(income.textContent).toContain("Earnings");

    click('.tabBtn[data-tab="buildings"]');
    const roomRow = dialog().querySelector<HTMLElement>(`tr[data-room="${bunks.id}"]`)!;
    expect(roomRow.children[1].textContent).toBe("10 people");
  });

  it("cleans up the dialog and calls the refresh callback on close", () => {
    open();
    expect(dialog()).not.toBeNull();

    Dialog.close(DIALOG_ID);
    expect(document.querySelector(`#${DIALOG_ID}`)).toBeNull();
    expect(onChange).toHaveBeenCalled();
  });

  it("switches to FATE mode via the rule-system pill and preserves Pathfinder data", () => {
    const pfOrg = BurgDowntime.addOrganization(1, { templateId: "thieves_guild" });
    const otherBurg: Burg = { i: 2, cell: 2, x: 10, y: 0, name: "Oakhaven" };
    pack.burgs.push(otherBurg);
    open();

    click('[data-action="toggle-rule-menu"]');
    click('[data-rule-system="fate"]');

    expect(options.map.ruleSystem).toBe("fate");
    expect(dialog().querySelector<HTMLElement>(".dialogTabs")!.style.display).toBe("none");
    expect(dialog().querySelector("#boSummary")!.textContent).toContain("0 Orgs");
    expect(dialog().querySelector(".ruleSystemPill")!.textContent).toContain("FATE");

    setValue("#boNewFateOrgName", "Harbor Syndicate", "input");
    click('[data-action="create-fate-org"]');
    expect(burg.fate?.organizations).toHaveLength(1);
    const fateOrg = burg.fate!.organizations[0];
    expect(fateOrg.name).toBe("Harbor Syndicate");

    click(`[data-fate-action="add-aspect"][data-fate-scope="${fateOrg.id}"]`);
    const aspectInput = dialog().querySelector<HTMLInputElement>(`.fateAspectInput[data-fate-scope="${fateOrg.id}"]`)!;
    aspectInput.value = "Masters of the Tide";
    aspectInput.dispatchEvent(new Event("change", { bubbles: true }));
    expect(fateOrg.aspects).toEqual(["Masters of the Tide"]);

    // Switch back to Pathfinder and confirm both datasets remain intact
    click('[data-action="toggle-rule-menu"]');
    click('[data-rule-system="pathfinder"]');
    expect(options.map.ruleSystem).toBe("pathfinder");
    expect(burg.downtime?.organizations[0]?.id).toBe(pfOrg.id);
    expect(burg.fate?.organizations[0]?.aspects).toEqual(["Masters of the Tide"]);
  });

  it("links a parent FATE organization across burgs", () => {
    options.map.ruleSystem = "fate";
    const otherBurg: Burg = { i: 2, cell: 2, x: 10, y: 0, name: "Oakhaven" };
    pack.burgs.push(otherBurg);
    const parent = BurgDowntime; // keep import used
    expect(parent).toBeDefined();
    open();

    setValue("#boNewFateOrgName", "Local Cell", "input");
    click('[data-action="create-fate-org"]');
    otherBurg.fate = {
      organizations: [
        {
          id: "forg1",
          name: "Grand Lodge",
          aspects: [],
          skills: [],
          feats: [],
          stress: { boxes: [1, 2, 3], filled: [false, false, false] },
          consequences: [],
          description: ""
        }
      ]
    };
    // Re-render to populate parent options
    click('[data-action="toggle-rule-menu"]');
    click('[data-rule-system="fate"]');

    const localOrg = burg.fate!.organizations[0];
    setValue(`.boFateOrgParent[data-org="${localOrg.id}"]`, "2|forg1");
    expect(localOrg.parent).toEqual({ burgId: 2, organizationId: "forg1" });
  });
});
