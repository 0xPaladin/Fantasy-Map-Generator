import { describe, expect, it } from "vitest";
import {
  BASE_CONTROL_DC,
  CHARTERS,
  GOVERNMENTS,
  HEARTLANDS,
  KINGDOM_ABILITIES,
  KINGDOM_FEATS,
  KINGDOM_SKILLS,
  LEADERSHIP_ROLES,
  MILESTONES,
  NEGOTIATION_DCS,
  SETTLEMENT_TYPES,
  SIZE_TIERS,
  settlementTypeByPopulation,
  sizeTier,
  TERRAIN_RP_COST,
  unrestPenalty
} from "./kingmaker";
import { ACTIVITIES } from "./kingmaker-activities";
import { EVENTS, RANDOM_EVENT_TABLE } from "./kingmaker-events";
import { STRUCTURES, STRUCTURES_BY_ID } from "./kingmaker-structures";

describe("kingmaker core tables", () => {
  it("has 4 abilities, 16 skills with valid key abilities", () => {
    expect(KINGDOM_ABILITIES).toHaveLength(4);
    const skills = Object.keys(KINGDOM_SKILLS);
    expect(skills).toHaveLength(16);
    for (const skill of skills)
      expect(KINGDOM_ABILITIES).toContain(KINGDOM_SKILLS[skill as keyof typeof KINGDOM_SKILLS].ability);
  });

  it("has 5 charters and 6 governments with valid bonus feats and skills", () => {
    expect(Object.keys(CHARTERS)).toHaveLength(5);
    expect(Object.keys(GOVERNMENTS)).toHaveLength(6);
    const featIds = KINGDOM_FEATS.map(feat => feat.id);
    const skillIds = Object.keys(KINGDOM_SKILLS);
    for (const government of Object.values(GOVERNMENTS)) {
      expect(featIds).toContain(government.feat);
      government.skills.forEach(skill => {
        expect(skillIds).toContain(skill);
      });
    }
  });

  it("has 8 heartlands and 8 leadership roles covering all abilities", () => {
    expect(Object.keys(HEARTLANDS)).toHaveLength(8);
    expect(Object.keys(LEADERSHIP_ROLES)).toHaveLength(8);
    const abilities = new Set(Object.values(LEADERSHIP_ROLES).map(role => role.ability));
    expect(abilities.size).toBe(4);
  });

  it("has 17 kingdom feats with unique ids", () => {
    expect(KINGDOM_FEATS).toHaveLength(17);
    expect(new Set(KINGDOM_FEATS.map(feat => feat.id)).size).toBe(17);
  });

  it("size tiers are contiguous from 1 upward", () => {
    expect(SIZE_TIERS[0].min).toBe(1);
    for (let i = 1; i < SIZE_TIERS.length; i++) expect(SIZE_TIERS[i].min).toBe(SIZE_TIERS[i - 1].max + 1);
    expect(sizeTier(1).die).toBe("1d4");
    expect(sizeTier(9).dcMod).toBe(0);
    expect(sizeTier(10).die).toBe("1d6");
    expect(sizeTier(25).storage).toBe(12);
    expect(sizeTier(50).die).toBe("1d10");
    expect(sizeTier(100).nation).toBe("Dominion");
    expect(sizeTier(100).dcMod).toBe(4);
    expect(sizeTier(1000).die).toBe("1d12");
  });

  it("base Control DC starts at 14 and rises monotonically to 40", () => {
    expect(BASE_CONTROL_DC).toHaveLength(21);
    expect(BASE_CONTROL_DC[1]).toBe(14);
    expect(BASE_CONTROL_DC[20]).toBe(40);
    for (let level = 2; level <= 20; level++)
      expect(BASE_CONTROL_DC[level]).toBeGreaterThanOrEqual(BASE_CONTROL_DC[level - 1]);
  });

  it("unrest penalties match the 1/5/10/15 tiers", () => {
    expect(unrestPenalty(0)).toBe(0);
    expect(unrestPenalty(1)).toBe(-1);
    expect(unrestPenalty(4)).toBe(-1);
    expect(unrestPenalty(5)).toBe(-2);
    expect(unrestPenalty(10)).toBe(-3);
    expect(unrestPenalty(15)).toBe(-4);
    expect(unrestPenalty(99)).toBe(-4);
  });

  it("settlement types use the printed consumption values", () => {
    expect(SETTLEMENT_TYPES.village.consumption).toBe(1);
    expect(SETTLEMENT_TYPES.town.consumption).toBe(2);
    expect(SETTLEMENT_TYPES.city.consumption).toBe(4);
    expect(SETTLEMENT_TYPES.metropolis.consumption).toBe(6);
    expect(settlementTypeByPopulation(400)).toBe("village");
    expect(settlementTypeByPopulation(401)).toBe("town");
    expect(settlementTypeByPopulation(2000)).toBe("town");
    expect(settlementTypeByPopulation(25000)).toBe("city");
    expect(settlementTypeByPopulation(25001)).toBe("metropolis");
  });

  it("rough terrain RP costs are 12/8/4/2/1", () => {
    expect(TERRAIN_RP_COST).toEqual({ mountains: 12, swamps: 8, forests: 4, hills: 2, plains: 1 });
  });

  it("lists the Kingmaker negotiation DCs", () => {
    expect(NEGOTIATION_DCS).toHaveLength(11);
    expect(NEGOTIATION_DCS.map(entry => entry.name)).toContain("Pitax");
  });

  it("milestone ids are unique", () => {
    expect(new Set(MILESTONES.map(milestone => milestone.id)).size).toBe(MILESTONES.length);
  });
});

describe("kingmaker activities", () => {
  it("codifies all 41 kingdom activities with unique ids (army activities are Appendix 3, out of scope)", () => {
    expect(ACTIVITIES).toHaveLength(41);
    expect(new Set(ACTIVITIES.map(activity => activity.id)).size).toBe(41);
  });

  it("only uses valid steps, traits, skills and outcome blocks", () => {
    const steps = new Set([
      "upkeep1",
      "commerce1",
      "commerce2",
      "commerce3",
      "commerce4",
      "activity1",
      "activity2",
      "activity3"
    ]);
    const skills = Object.keys(KINGDOM_SKILLS);
    for (const activity of ACTIVITIES) {
      expect(steps.has(activity.step)).toBe(true);
      expect(activity.outcomes.cs).toBeTruthy();
      expect(activity.outcomes.s).toBeTruthy();
      expect(activity.outcomes.f).toBeTruthy();
      expect(activity.outcomes.cf).toBeTruthy();
      expect(activity.skills.length).toBeGreaterThan(0);
      activity.skills.forEach(skill => {
        expect(skills).toContain(skill);
      });
    }
  });

  it("spreads activities over all turn steps", () => {
    const used = new Set(ACTIVITIES.map(activity => activity.step));
    expect(used.size).toBe(8);
  });
});

describe("kingmaker events", () => {
  it("codifies all 45 events with unique ids", () => {
    expect(EVENTS).toHaveLength(45);
    expect(new Set(EVENTS.map(event => event.id)).size).toBe(45);
  });

  it("random event table covers 1–100 without gaps or overlaps and references known events", () => {
    const ids = new Set(EVENTS.map(event => event.id));
    let expected = 1;
    for (const row of RANDOM_EVENT_TABLE) {
      expect(row.min).toBe(expected);
      expect(row.max).toBeGreaterThanOrEqual(row.min);
      expect(ids.has(row.id)).toBe(true);
      expected = row.max + 1;
    }
    expect(expected).toBe(101);
  });

  it("uses valid kingdom skills and leadership roles", () => {
    const skills = Object.keys(KINGDOM_SKILLS);
    const roles = Object.keys(LEADERSHIP_ROLES);
    for (const event of EVENTS) {
      expect(skills).toContain(event.skill);
      expect(roles).toContain(event.leader);
    }
  });
});

describe("kingmaker structures", () => {
  it("codifies all 76 structures with unique ids", () => {
    expect(STRUCTURES).toHaveLength(76);
    expect(new Set(STRUCTURES.map(structure => structure.id)).size).toBe(76);
  });

  it("upgrade references are consistent and acyclic", () => {
    const depthOf = (id: string, seen = new Set<string>()): number => {
      expect(seen.has(id)).toBe(false); // no cycles
      seen.add(id);
      const structure = STRUCTURES_BY_ID[id];
      expect(structure).toBeTruthy();
      const parents = structure?.upgradeFrom ?? [];
      return parents.length ? 1 + Math.max(...parents.map(parent => depthOf(parent, seen))) : 0;
    };
    for (const structure of STRUCTURES) {
      for (const from of structure.upgradeFrom ?? []) expect(STRUCTURES_BY_ID[from]).toBeTruthy();
      for (const to of structure.upgradeTo ?? []) expect(STRUCTURES_BY_ID[to]).toBeTruthy();
      depthOf(structure.id);
    }
  });

  it("uses plausible stat lines", () => {
    const skills = Object.keys(KINGDOM_SKILLS);
    for (const structure of STRUCTURES) {
      expect(structure.lots).toBeGreaterThanOrEqual(0);
      expect(structure.level).toBeGreaterThanOrEqual(0);
      expect(structure.cost.rp).toBeGreaterThanOrEqual(0);
      expect(structure.construction.dc).toBeGreaterThanOrEqual(0);
      expect(structure.construction.dc).toBeLessThanOrEqual(40);
      structure.construction.skills.forEach(skill => {
        expect(skills).toContain(skill);
      });
      if (structure.traits.includes("infrastructure")) expect(structure.lots).toBe(0);
    }
  });

  it("capacity flags only use real commodities", () => {
    for (const structure of STRUCTURES) {
      if (structure.flags?.capacity)
        expect(["food", "lumber", "luxuries", "ore", "stone"]).toContain(structure.flags.capacity.commodity);
    }
  });
});
