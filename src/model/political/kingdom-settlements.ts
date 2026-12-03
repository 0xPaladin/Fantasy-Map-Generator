// Kingmaker settlement model: Urban Grid geometry and derived values.
// Grid state lives on `burg.kingdom`; nothing here mutates FMG data.
// Reference: docs/plans/kingmaker-settlements-structures.md, docs/plans/kingdom-sheet.md

import { SETTLEMENT_TYPES, settlementTypeByPopulation } from "@/data/kingmaker";
import { STRUCTURES, type StructureDef } from "@/data/kingmaker-structures";
import { Pack } from "@/model/graph/pack-generator";
import type { Burg } from "@/model/political/burgs-generator";
import { territoryOf } from "@/model/political/kingdom-seed";
import type {
  Commodity,
  KingdomSettlement,
  KingdomStructureInstance,
  ProficiencyRank,
  SettlementGrid,
  SettlementType
} from "@/types/kingdom";

/** 3×3 blocks per grid, each block a 2×2 group of lots */
export const BLOCKS_PER_GRID = 9;
export const LOTS_PER_BLOCK = 4;
export const LOTS_PER_GRID = 36;

/** Buildable blocks by settlement type; a metropolis opens a second grid at block 10 */
const MAX_BLOCKS: Record<SettlementType, number> = { village: 1, town: 4, city: 9, metropolis: 18 };

/** A block is four contiguous lots (block-major numbering) */
export function blockOfLot(lot: number): number {
  return Math.floor(lot / LOTS_PER_BLOCK);
}

export function blockLots(block: number): number[] {
  return Array.from({ length: LOTS_PER_BLOCK }, (_, offset) => block * LOTS_PER_BLOCK + offset);
}

export function lotIsValid(lot: number): boolean {
  return Number.isInteger(lot) && lot >= 0 && lot < LOTS_PER_GRID;
}

const RANKS: ProficiencyRank[] = ["trained", "expert", "master", "legendary"];

/** Rank check for a structure's construction requirement */
export function rankAtLeast(current: ProficiencyRank | undefined, required: ProficiencyRank | "untrained"): boolean {
  if (required === "untrained") return true;
  if (!current) return false;
  return RANKS.indexOf(current) >= RANKS.indexOf(required);
}

/** Damaged and rubble structures no longer provide their effects */
export function structureIsActive(instance: KingdomStructureInstance): boolean {
  return !instance.rubble && !instance.damaged;
}

export function maxBlocks(type: SettlementType): number {
  return MAX_BLOCKS[type];
}

/** Whether a block exists for the settlement type (grid 0 first, then a second metropolis grid) */
export function isBlockBuildable(type: SettlementType, block: number, grid = 0): boolean {
  if (!Number.isInteger(block) || block < 0 || block >= BLOCKS_PER_GRID) return false;
  return grid * BLOCKS_PER_GRID + block < MAX_BLOCKS[type];
}

export function buildableBlocks(type: SettlementType, grid = 0): number[] {
  const blocks: number[] = [];
  for (let block = 0; block < BLOCKS_PER_GRID; block += 1) {
    if (isBlockBuildable(type, block, grid)) blocks.push(block);
  }
  return blocks;
}

/** A grid with no structures, land borders by default */
export function createGrid(borders?: Partial<SettlementGrid["borders"]>): SettlementGrid {
  return {
    borders: { n: "land", e: "land", s: "land", w: "land", ...borders },
    walls: {},
    bridges: {},
    infrastructure: {},
    lots: Array.from({ length: LOTS_PER_GRID }, () => null)
  };
}

export function createSettlement(
  type: SettlementType,
  borders?: Partial<SettlementGrid["borders"]>
): KingdomSettlement {
  return { type, grids: [createGrid(borders)], structures: [] };
}

/** Real population of a burg, using the map's population scale and urbanization rate */
export function settlementPeople(burg: Pick<Burg, "population">): number {
  const { scale, urbanization } = options.map.units.population;
  return Math.round((burg.population || 0) * scale * urbanization.rate);
}

/** Stored type wins so growth persists; otherwise derive from population */
export function settlementType(burg: Burg): SettlementType {
  return burg.kingdom?.type ?? settlementTypeByPopulation(settlementPeople(burg));
}

/**
 * Create the settlement grid on first access. Borders default to land, with one water edge
 * when the burg's province has a river, lake or swamp (editable before the first structure).
 */
export function ensureSettlement(burgId: number): KingdomSettlement | null {
  const burg = pack.burgs[burgId];
  if (!burg || burg.removed || !burg.state) return null;
  if (burg.kingdom) return burg.kingdom;

  const type = settlementType(burg);
  const provinceId = pack.cells.province[burg.cell];
  const province = burg.state
    ? territoryOf(burg.state).find(candidate => candidate.id === `province:${provinceId}`)
    : undefined;
  const borders: SettlementGrid["borders"] = { n: "land", e: "land", s: "land", w: "land" };
  if (province?.hasRiver || province?.hasLake || province?.terrain === "swamps") borders.n = "water";

  burg.kingdom = createSettlement(type, borders);
  Pack.markChanged();
  return burg.kingdom;
}

export function structureDef(instance: Pick<KingdomStructureInstance, "structureId">): StructureDef | undefined {
  return STRUCTURES.find(candidate => candidate.id === instance.structureId);
}

export function structureAt(
  settlement: KingdomSettlement,
  lot: number,
  grid = 0
): KingdomStructureInstance | undefined {
  const id = settlement.grids[grid]?.lots[lot];
  if (!id) return undefined;
  return settlement.structures.find(instance => instance.id === id);
}

/** The single block holding all lots, or null when they span blocks */
export function blockOfLots(lots: number[]): number | null {
  if (!lots.length) return null;
  const block = blockOfLot(lots[0]);
  return lots.every(lot => blockOfLot(lot) === block) ? block : null;
}

/** Whether the lots are free, optionally ignoring one instance (the one being upgraded) */
export function lotsAvailable(settlement: KingdomSettlement, grid: number, lots: number[], ignoreId?: string): boolean {
  const gridLots = settlement.grids[grid]?.lots;
  return lots.every(lot => lotIsValid(lot) && (gridLots[lot] === null || gridLots[lot] === ignoreId));
}

/** First buildable block with enough free lots (or the preferred block only) */
export function findFreeLots(
  settlement: KingdomSettlement,
  type: SettlementType,
  count: number,
  grid = 0,
  preferredBlock?: number
): number[] | null {
  const blocks = preferredBlock != null ? [preferredBlock] : buildableBlocks(type, grid);
  for (const block of blocks) {
    if (!isBlockBuildable(type, block, grid)) continue;
    const free = blockLots(block).filter(lot => settlement.grids[grid]?.lots[lot] === null);
    if (free.length >= count) return free.slice(0, count);
  }
  return null;
}

/** Whether a block contains an active structure with one of the given catalog ids */
export function blockHasStructure(
  settlement: KingdomSettlement,
  grid: number,
  block: number,
  structureIds: string[]
): boolean {
  return blockLots(block).some(lot => {
    const instance = structureAt(settlement, lot, grid);
    return Boolean(instance && structureIsActive(instance) && structureIds.includes(instance.structureId));
  });
}

export function blockHasResidential(settlement: KingdomSettlement, grid: number, block: number): boolean {
  return blockLots(block).some(lot => {
    const instance = structureAt(settlement, lot, grid);
    return Boolean(instance && structureIsActive(instance) && structureDef(instance)?.traits.includes("residential"));
  });
}

/** Rubble a set of lots, dropping the structures that occupied them */
export function makeRubble(settlement: KingdomSettlement, grid: number, lots: number[]): void {
  for (const lot of lots) {
    const id = settlement.grids[grid]?.lots[lot];
    if (id === "rubble") continue;
    if (id) {
      const instance = settlement.structures.find(candidate => candidate.id === id);
      if (instance) {
        instance.lots = instance.lots.filter(candidate => !(instance.grid === grid && candidate === lot));
        if (!instance.lots.length) {
          const index = settlement.structures.indexOf(instance);
          if (index >= 0) settlement.structures.splice(index, 1);
        } else {
          instance.damaged = true;
        }
      }
    }
    settlement.grids[grid].lots[lot] = "rubble";
  }
}

export function gridStructures(settlement: KingdomSettlement, grid = 0): KingdomStructureInstance[] {
  return settlement.structures.filter(instance => instance.grid === grid);
}

/** Lots occupied by a real structure (Rubble blocks building but is not a structure) */
function lotHasStructure(settlement: KingdomSettlement, grid: number, lot: number): boolean {
  const id = settlement.grids[grid]?.lots[lot];
  return Boolean(id && id !== "rubble");
}

export function filledLots(settlement: KingdomSettlement): number {
  return settlement.grids.reduce((sum, grid) => sum + grid.lots.filter(Boolean).length, 0);
}

/** Blocks with at least one structure, counted per grid */
export function blocksUsed(settlement: KingdomSettlement): number {
  let used = 0;
  settlement.grids.forEach((_grid, gridIndex) => {
    for (let block = 0; block < BLOCKS_PER_GRID; block += 1) {
      if (blockLots(block).some(lot => lotHasStructure(settlement, gridIndex, lot))) used += 1;
    }
  });
  return used;
}

/** Settlement level = number of completely filled blocks */
export function settlementLevel(settlement: KingdomSettlement): number {
  let level = 0;
  settlement.grids.forEach((_grid, gridIndex) => {
    for (let block = 0; block < BLOCKS_PER_GRID; block += 1) {
      const lots = blockLots(block);
      if (lots.every(lot => lotHasStructure(settlement, gridIndex, lot))) level += 1;
    }
  });
  return level;
}

/** Lots in a block that hold a real structure (Rubble does not count) */
export function blockStructureLots(settlement: KingdomSettlement, block: number, grid = 0): number {
  return blockLots(block).filter(lot => lotHasStructure(settlement, grid, lot)).length;
}

export interface SettlementGrowthRequirement {
  from: SettlementType;
  to: SettlementType | null;
  /** kingdom level needed for the transition */
  requiredLevel: number;
  /** blocks that each need lotsPerBlock structure lots */
  requiredBlocks: number;
  lotsPerBlock: number;
  blocksReady: number;
  overcrowded: boolean;
  canGrow: boolean;
  reason: string | null;
}

const GROWTH: Record<SettlementType, { to: SettlementType | null; level: number; blocks: number; lots: number }> = {
  village: { to: "town", level: 3, blocks: 1, lots: 4 },
  town: { to: "city", level: 9, blocks: 4, lots: 2 },
  city: { to: "metropolis", level: 15, blocks: 9, lots: 2 },
  metropolis: { to: null, level: 0, blocks: 0, lots: 0 }
};

/** Growth checklist for the next settlement type (rules: settlements doc §1.5) */
export function settlementGrowth(settlement: KingdomSettlement, kingdomLevel: number): SettlementGrowthRequirement {
  const rule = GROWTH[settlement.type];
  if (!rule.to) {
    return {
      from: settlement.type,
      to: null,
      requiredLevel: 0,
      requiredBlocks: 0,
      lotsPerBlock: 0,
      blocksReady: 0,
      overcrowded: isOvercrowded(settlement),
      canGrow: false,
      reason: "A metropolis cannot grow further"
    };
  }
  const blocksReady = Array.from({ length: rule.blocks }, (_, block) => block).filter(
    block => blockStructureLots(settlement, block) >= rule.lots
  ).length;
  const overcrowded = isOvercrowded(settlement);
  let reason: string | null = null;
  if (overcrowded) reason = "The settlement is Overcrowded";
  else if (kingdomLevel < rule.level) reason = `Requires kingdom level ${rule.level}`;
  else if (blocksReady < rule.blocks)
    reason = `Needs ${rule.lots} lots in each of ${rule.blocks} blocks (${blocksReady}/${rule.blocks})`;
  return {
    from: settlement.type,
    to: rule.to,
    requiredLevel: rule.level,
    requiredBlocks: rule.blocks,
    lotsPerBlock: rule.lots,
    blocksReady,
    overcrowded,
    canGrow: reason == null,
    reason
  };
}

/** Residential lots, from the structures' traits */
export function residentialLots(settlement: KingdomSettlement): number {
  return settlement.structures.reduce((sum, instance) => {
    if (!structureIsActive(instance)) return sum;
    const def = structureDef(instance);
    return def?.traits.includes("residential") ? sum + instance.lots.length : sum;
  }, 0);
}

/** Overcrowded when Residential lots < blocks holding any structure */
export function isOvercrowded(settlement: KingdomSettlement): boolean {
  return residentialLots(settlement) < blocksUsed(settlement);
}

/** Settlement Consumption: type base plus structure modifiers (min 0) */
export function settlementConsumption(settlement: KingdomSettlement): number {
  const base = SETTLEMENT_TYPES[settlement.type].consumption;
  let delta = 0;
  for (const instance of settlement.structures) {
    if (!structureIsActive(instance)) continue;
    const def = structureDef(instance);
    const change = def?.flags?.consumption ?? 0;
    if (!change) continue;
    if (def?.flags?.requiresWaterBorder && !settlementHasWaterBorder(settlement)) continue;
    delta += change;
  }
  return Math.max(0, base + delta);
}

/** Capacity bonus per commodity from Granary, Lumberyard, Secure Warehouse, Foundry, Stonemason */
export function settlementCapacity(settlement: KingdomSettlement, commodity: Commodity): number {
  return settlement.structures.reduce((sum, instance) => {
    if (!structureIsActive(instance)) return sum;
    const capacity = structureDef(instance)?.flags?.capacity;
    return capacity?.commodity === commodity ? sum + capacity.amount : sum;
  }, 0);
}

export function settlementMaxItemBonus(settlement: KingdomSettlement): number {
  return SETTLEMENT_TYPES[settlement.type].maxItemBonus;
}

export function settlementHasWaterBorder(settlement: KingdomSettlement): boolean {
  return settlement.grids.some(grid => Object.values(grid.borders).includes("water"));
}

/** Island: every border is water; influence is 0 until a bridge crosses one of them */
export function settlementIsIsland(settlement: KingdomSettlement): boolean {
  return settlement.grids.some(grid => {
    const sides = Object.values(grid.borders);
    if (!sides.every(side => side === "water")) return false;
    return !Object.values(grid.bridges).some(Boolean);
  });
}

/** Influence radius in hexes (provinces); islands have none until bridged */
export function settlementInfluence(settlement: KingdomSettlement): number {
  if (settlementIsIsland(settlement)) return 0;
  return SETTLEMENT_TYPES[settlement.type].influence;
}

const adjacencyCache = new WeakMap<object, Map<number, Set<number>>>();

/** Province adjacency derived from neighbouring cells, cached per pack */
export function provinceAdjacency(): Map<number, Set<number>> {
  const cached = adjacencyCache.get(pack);
  if (cached) return cached;

  const adjacency = new Map<number, Set<number>>();
  const { cells } = pack;
  const neighbors = cells.c ?? [];
  for (const cell of cells.i) {
    const province = cells.province[cell];
    if (!province) continue;
    for (const next of neighbors[cell] ?? []) {
      const other = cells.province[next];
      if (!other || other === province) continue;
      let edges = adjacency.get(province);
      if (!edges) {
        edges = new Set();
        adjacency.set(province, edges);
      }
      edges.add(other);
    }
  }
  adjacencyCache.set(pack, adjacency);
  return adjacency;
}

/** Province distances in hex steps, breadth-first up to `max` (0 = the same province) */
export function provinceDistances(from: number, max = 3): Map<number, number> {
  const distances = new Map<number, number>([[from, 0]]);
  const queue = [from];
  const adjacency = provinceAdjacency();
  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    const distance = distances.get(current) ?? 0;
    if (distance >= max) continue;
    for (const next of adjacency.get(current) ?? []) {
      if (distances.has(next)) continue;
      distances.set(next, distance + 1);
      queue.push(next);
    }
  }
  return distances;
}
