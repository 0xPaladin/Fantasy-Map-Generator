// FATE character sheet shapes for Burg Organizations and States/Kingdoms. See docs/plans/fate-sheets.md

export type RuleSystem = "pathfinder" | "fate";

export type FateFeatType = "bonus" | "swap" | "exception";

export interface FateSkillTier {
  /** Skill rank bonus from +1 (Average) to +8 (Legendary). */
  bonus: number;
  /** Skill names sitting at this bonus rank. */
  skills: string[];
}

export interface FateFeat {
  name: string;
  type: FateFeatType;
  text: string;
}

export interface FateStressTrack {
  /** Shift capacity of each stress box (e.g. [1, 2, 3]). */
  boxes: number[];
  /** Checked state of each box; invariant: filled.length === boxes.length. */
  filled: boolean[];
}

/** Shared FATE character sheet used for both States/Kingdoms and Burg Organizations. */
export interface FateSheet {
  name: string;
  aspects: string[];
  skills: FateSkillTier[];
  feats: FateFeat[];
  stress: FateStressTrack;
  consequences: string[];
  description: string;
}

export interface FateOrganizationRef {
  burgId: number;
  organizationId: string;
}

export interface FateOrganization extends FateSheet {
  id: string;
  parent?: FateOrganizationRef;
}

export interface BurgFateState {
  organizations: FateOrganization[];
}
