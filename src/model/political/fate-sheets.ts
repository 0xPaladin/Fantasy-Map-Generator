// FATE character sheet model for Burg Organizations (`burg.fate`) and States/Kingdoms (`state.fateKingdom`).
// See docs/plans/fate-sheets.md

import { Pack } from "@/model/graph/pack-generator";
import { Options } from "@/model/options/options-model";
import type { Burg } from "@/model/political/burgs-generator";
import type { State } from "@/model/political/states-generator";
import type {
  BurgFateState,
  FateFeat,
  FateFeatType,
  FateOrganization,
  FateOrganizationRef,
  FateSheet,
  FateSkillTier,
  RuleSystem
} from "@/types/fate";
import { minmax } from "@/utils/number-utils";
import { requireName, requireOneOf } from "@/utils/validation-utils";

const RULE_SYSTEMS = ["pathfinder", "fate"] as const;
const FEAT_TYPES = ["bonus", "swap", "exception"] as const;
const DEFAULT_STRESS_BOXES = [1, 2, 3];

function clampBonus(bonus: number): number {
  if (!Number.isFinite(bonus)) return 1;
  return minmax(Math.round(bonus), 1, 8);
}

function sortSkillTiers(skills: FateSkillTier[]): void {
  skills.sort((a, b) => b.bonus - a.bonus);
}

function nextOrgId(organizations: readonly FateOrganization[]): string {
  const ids = new Set(organizations.map(org => org.id));
  let index = 1;
  while (ids.has(`forg${index}`)) index++;
  return `forg${index}`;
}

function findOrg(burgId: number, orgId: string): FateOrganization | undefined {
  return pack.burgs[burgId]?.fate?.organizations.find(org => org.id === orgId);
}

function hasParentCycle(burgId: number, orgId: string, candidate: FateOrganizationRef): boolean {
  const visited = new Set<string>([`${burgId}:${orgId}`]);
  let cursor: FateOrganizationRef | undefined = candidate;
  while (cursor) {
    const key = `${cursor.burgId}:${cursor.organizationId}`;
    if (visited.has(key)) return true;
    visited.add(key);
    cursor = findOrg(cursor.burgId, cursor.organizationId)?.parent;
  }
  return false;
}

function clearChildParents(burgId: number, orgId: string): void {
  for (const burg of pack.burgs) {
    if (!burg?.i || !burg.fate) continue;
    for (const org of burg.fate.organizations) {
      if (org.parent?.burgId === burgId && org.parent.organizationId === orgId) {
        delete org.parent;
      }
    }
  }
}

class FateSheetsModule {
  getRuleSystem(): RuleSystem {
    return options?.map?.ruleSystem ?? "pathfinder";
  }

  setRuleSystem(system: RuleSystem): void {
    const next = requireOneOf(system, RULE_SYSTEMS, "The rule system") as RuleSystem;
    if (options.map.ruleSystem === next) return;
    options.map.ruleSystem = next;
    Options.save();
    Pack.markChanged();
  }

  createDefaultSheet(name: string): FateSheet {
    return {
      name: requireName(name),
      aspects: [],
      skills: [],
      feats: [],
      stress: {
        boxes: [...DEFAULT_STRESS_BOXES],
        filled: DEFAULT_STRESS_BOXES.map(() => false)
      },
      consequences: [],
      description: ""
    };
  }

  // --- Shared FateSheet field helpers ---

  setName(sheet: FateSheet, name: string): void {
    sheet.name = requireName(name);
  }

  addAspect(sheet: FateSheet, text = ""): void {
    sheet.aspects.push(text.trim());
  }

  setAspect(sheet: FateSheet, index: number, text: string): void {
    if (index < 0 || index >= sheet.aspects.length) return;
    sheet.aspects[index] = text.trim();
  }

  removeAspect(sheet: FateSheet, index: number): void {
    if (index < 0 || index >= sheet.aspects.length) return;
    sheet.aspects.splice(index, 1);
  }

  addSkillTier(sheet: FateSheet, bonus?: number): FateSkillTier {
    const used = new Set(sheet.skills.map(tier => tier.bonus));
    const chosen =
      bonus !== undefined ? clampBonus(bonus) : ([4, 3, 2, 1, 5, 6, 7, 8].find(rank => !used.has(rank)) ?? 1);
    const existing = sheet.skills.find(tier => tier.bonus === chosen);
    if (existing) return existing;
    const tier: FateSkillTier = { bonus: chosen, skills: [] };
    sheet.skills.push(tier);
    sortSkillTiers(sheet.skills);
    return tier;
  }

  setSkillTierBonus(sheet: FateSheet, tierIndex: number, bonus: number): void {
    const tier = sheet.skills[tierIndex];
    if (!tier) return;
    const nextBonus = clampBonus(bonus);
    if (tier.bonus === nextBonus) return;
    const duplicate = sheet.skills.find((other, index) => index !== tierIndex && other.bonus === nextBonus);
    if (duplicate) {
      for (const skill of tier.skills) {
        if (!duplicate.skills.includes(skill)) duplicate.skills.push(skill);
      }
      sheet.skills.splice(tierIndex, 1);
    } else {
      tier.bonus = nextBonus;
    }
    sortSkillTiers(sheet.skills);
  }

  removeSkillTier(sheet: FateSheet, tierIndex: number): void {
    if (tierIndex < 0 || tierIndex >= sheet.skills.length) return;
    sheet.skills.splice(tierIndex, 1);
  }

  addSkill(sheet: FateSheet, tierIndex: number, skillName: string): void {
    const tier = sheet.skills[tierIndex];
    const clean = skillName.trim();
    if (!tier || !clean) return;
    if (!tier.skills.includes(clean)) tier.skills.push(clean);
  }

  setSkill(sheet: FateSheet, tierIndex: number, skillIndex: number, skillName: string): void {
    const tier = sheet.skills[tierIndex];
    if (!tier || skillIndex < 0 || skillIndex >= tier.skills.length) return;
    const clean = skillName.trim();
    if (!clean) {
      tier.skills.splice(skillIndex, 1);
      return;
    }
    tier.skills[skillIndex] = clean;
  }

  removeSkill(sheet: FateSheet, tierIndex: number, skillIndex: number): void {
    const tier = sheet.skills[tierIndex];
    if (!tier || skillIndex < 0 || skillIndex >= tier.skills.length) return;
    tier.skills.splice(skillIndex, 1);
  }

  addFeat(sheet: FateSheet, feat: Partial<FateFeat> = {}): FateFeat {
    const type = feat.type ? (requireOneOf(feat.type, FEAT_TYPES, "The feat type") as FateFeatType) : "bonus";
    const entry: FateFeat = {
      name: (feat.name ?? "").trim(),
      type,
      text: (feat.text ?? "").trim()
    };
    sheet.feats.push(entry);
    return entry;
  }

  updateFeat(sheet: FateSheet, index: number, patch: Partial<FateFeat>): void {
    const feat = sheet.feats[index];
    if (!feat) return;
    if (patch.name !== undefined) feat.name = patch.name.trim();
    if (patch.type !== undefined) feat.type = requireOneOf(patch.type, FEAT_TYPES, "The feat type") as FateFeatType;
    if (patch.text !== undefined) feat.text = patch.text.trim();
  }

  removeFeat(sheet: FateSheet, index: number): void {
    if (index < 0 || index >= sheet.feats.length) return;
    sheet.feats.splice(index, 1);
  }

  toggleStressBox(sheet: FateSheet, index: number): void {
    if (index < 0 || index >= sheet.stress.boxes.length) return;
    sheet.stress.filled[index] = !sheet.stress.filled[index];
  }

  addStressBox(sheet: FateSheet, value?: number): void {
    const last = sheet.stress.boxes.at(-1) ?? 0;
    const boxValue = value !== undefined && Number.isFinite(value) ? Math.max(1, Math.round(value)) : last + 1;
    sheet.stress.boxes.push(boxValue);
    sheet.stress.filled.push(false);
  }

  setStressBoxValue(sheet: FateSheet, index: number, value: number): void {
    if (index < 0 || index >= sheet.stress.boxes.length) return;
    if (!Number.isFinite(value)) return;
    sheet.stress.boxes[index] = Math.max(1, Math.round(value));
  }

  removeStressBox(sheet: FateSheet, index: number): void {
    if (index < 0 || index >= sheet.stress.boxes.length) return;
    sheet.stress.boxes.splice(index, 1);
    sheet.stress.filled.splice(index, 1);
  }

  addConsequence(sheet: FateSheet, text = ""): void {
    sheet.consequences.push(text.trim());
  }

  setConsequence(sheet: FateSheet, index: number, text: string): void {
    if (index < 0 || index >= sheet.consequences.length) return;
    sheet.consequences[index] = text.trim();
  }

  removeConsequence(sheet: FateSheet, index: number): void {
    if (index < 0 || index >= sheet.consequences.length) return;
    sheet.consequences.splice(index, 1);
  }

  setDescription(sheet: FateSheet, description: string): void {
    sheet.description = description;
  }

  // --- Burg FATE Organization operations ---

  getBurgOrganizations(burgId: number): FateOrganization[] {
    return pack.burgs[burgId]?.fate?.organizations ?? [];
  }

  addOrganization(burgId: number, name?: string): FateOrganization {
    const burg = this.livingBurg(burgId);
    const fate = this.ensureBurgFate(burg);
    const organization: FateOrganization = {
      id: nextOrgId(fate.organizations),
      ...this.createDefaultSheet(name?.trim() || "New Organization")
    };
    fate.organizations.push(organization);
    Pack.markChanged();
    return organization;
  }

  removeOrganization(burgId: number, orgId: string): void {
    const burg = this.livingBurg(burgId);
    const fate = burg.fate;
    if (!fate) return;
    const index = fate.organizations.findIndex(org => org.id === orgId);
    if (index < 0) throw new Error(`Organization ${orgId} does not exist in burg ${burgId}`);
    fate.organizations.splice(index, 1);
    clearChildParents(burgId, orgId);
    if (!fate.organizations.length) delete burg.fate;
    Pack.markChanged();
  }

  setOrganizationParent(burgId: number, orgId: string, parent: FateOrganizationRef | null): void {
    const burg = this.livingBurg(burgId);
    const org = this.requireOrganization(burg, orgId);
    if (!parent) {
      delete org.parent;
      Pack.markChanged();
      return;
    }
    if (parent.burgId === burg.i && parent.organizationId === orgId) {
      throw new Error("An organization cannot be its own parent");
    }
    if (!findOrg(parent.burgId, parent.organizationId)) {
      throw new Error(`Parent organization ${parent.organizationId} does not exist`);
    }
    if (hasParentCycle(burg.i, orgId, parent)) {
      throw new Error("Parent link would create a cycle");
    }
    org.parent = { burgId: parent.burgId, organizationId: parent.organizationId };
    Pack.markChanged();
  }

  withOrganization(burgId: number, orgId: string, fn: (org: FateOrganization) => void): FateOrganization {
    const burg = this.livingBurg(burgId);
    const org = this.requireOrganization(burg, orgId);
    fn(org);
    Pack.markChanged();
    return org;
  }

  // --- State / Kingdom FATE Sheet operations ---

  hasKingdom(stateId: number): boolean {
    return Boolean(pack.states[stateId]?.fateKingdom);
  }

  getKingdom(stateId: number): FateSheet | undefined {
    return pack.states[stateId]?.fateKingdom;
  }

  createKingdom(stateId: number, name?: string): FateSheet {
    const state = this.livingState(stateId);
    const sheet = this.createDefaultSheet(name?.trim() || state.name || `State ${stateId}`);
    state.fateKingdom = sheet;
    Pack.markChanged();
    return sheet;
  }

  removeKingdom(stateId: number): void {
    const state = pack.states[stateId];
    if (!state?.fateKingdom) return;
    delete state.fateKingdom;
    Pack.markChanged();
  }

  withKingdom(stateId: number, fn: (sheet: FateSheet) => void): FateSheet {
    const state = this.livingState(stateId);
    if (!state.fateKingdom) throw new Error(`State ${stateId} does not have a FATE kingdom sheet`);
    fn(state.fateKingdom);
    Pack.markChanged();
    return state.fateKingdom;
  }

  private livingBurg(burgId: number): Burg {
    const burg = pack.burgs[burgId];
    if (!burg || burg.removed) throw new Error(`Burg ${burgId} does not exist`);
    return burg;
  }

  private ensureBurgFate(burg: Burg): BurgFateState {
    burg.fate ??= { organizations: [] };
    return burg.fate;
  }

  private requireOrganization(burg: Burg, orgId: string): FateOrganization {
    const org = burg.fate?.organizations.find(item => item.id === orgId);
    if (!org) throw new Error(`Organization ${orgId} does not exist in burg ${burg.i}`);
    return org;
  }

  private livingState(stateId: number): State {
    const state = pack.states[stateId];
    if (!stateId || !state || state.removed) throw new Error(`Cannot use a FATE kingdom sheet for state ${stateId}`);
    return state;
  }
}

export const FateSheets = new FateSheetsModule();
