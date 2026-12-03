// Derives Kingmaker kingdom suggestions from FMG map data; see docs/plans/kingdom-sheet.md section 2.2
// Read-only over `pack`: the sheet owns kingdom state, FMG data only seeds it.

import { isDangerMarkerType } from "@/data/danger-markers";
import {
  BRIDGE_MARKER_TYPES,
  CHARTERS,
  DEFAULT_INVESTED,
  FORM_TO_GOVERNMENT,
  GOVERNMENTS,
  HEARTLANDS,
  HOSTILE_MARKER_TYPES,
  LANDMARK_MARKER_TYPES,
  LEADERSHIP_ROLES,
  RAW_GOOD_COMMODITY,
  REFUGE_MARKER_TYPES,
  RUINS_MARKER_TYPES,
  STRUCTURE_MARKER_TYPES,
  settlementTypeByPopulation
} from "@/data/kingmaker";
import { Accounts } from "@/model/economy/accounts";
import { Corruption } from "@/model/economy/corruption";
import { Goods } from "@/model/economy/goods-generator";
import { Stability } from "@/model/political/stability";
import type { State } from "@/model/political/states-generator";
import { Development } from "@/model/society/development-generator";
import type { Marker } from "@/model/story/markers-generator";
import type {
  CharterId,
  Commodity,
  GovernmentId,
  HeartlandId,
  HexCommodity,
  HexTerrain,
  KingdomAbility,
  KingdomProvince,
  KingdomSheet,
  KingdomSkill,
  SettlementType
} from "@/types/kingdom";
import { rand } from "@/utils/probability-utils";

/** Generator heights at or above these count as hills / mountains (Stone spawns at 40+, Marble at 60+) */
const HILLS_H = 45;
const MOUNTAINS_H = 70;
const FOREST_BIOMES = new Set([5, 6, 7, 8, 9]); // tropical seasonal, temperate deciduous, tropical rain, temperate rain, taiga
const WETLAND_BIOME = 12;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** Kingdom Size: the number of provinces the state claims (min 1) */
export function kingdomSize(state: State): number {
  return Math.max(1, state.provinces?.length ?? 0);
}

function terrainOf(maxH: number, dominantBiome: number): HexTerrain {
  if (maxH >= MOUNTAINS_H) return "mountains";
  if (dominantBiome === WETLAND_BIOME) return "swamps";
  if (FOREST_BIOMES.has(dominantBiome)) return "forests";
  if (maxH >= HILLS_H) return "hills";
  return "plains";
}

function featurePriority(feature: string): number {
  const order = [
    "bridge",
    "ruins",
    "landmark",
    "refuge",
    "structure",
    "resource",
    "farmland",
    "workSite",
    "freehold",
    "settlement"
  ];
  return order.indexOf(feature);
}

function markerFeature(type: string): { feature: string; label: string } | null {
  if (BRIDGE_MARKER_TYPES.includes(type)) return { feature: "bridge", label: "Bridge" };
  if (RUINS_MARKER_TYPES.includes(type)) return { feature: "ruins", label: "Ruins" };
  if (LANDMARK_MARKER_TYPES.includes(type)) return { feature: "landmark", label: "Landmark" };
  if (REFUGE_MARKER_TYPES.includes(type)) return { feature: "refuge", label: "Refuge" };
  if (STRUCTURE_MARKER_TYPES.includes(type)) return { feature: "structure", label: "Structure" };
  return null;
}

function commodityOfGood(goodName: string, tags: string[]): HexCommodity | Commodity | null {
  const raw = RAW_GOOD_COMMODITY[goodName.toLowerCase()];
  if (raw) return raw;
  if (tags.includes("food")) return "food";
  if (tags.includes("luxury")) return "luxuries";
  return null;
}

interface ProvinceScan {
  biomes: Map<number, number>;
  maxH: number;
  hasRiver: boolean;
  hasLake: boolean;
  deposits: Map<HexCommodity | Commodity, { goods: Set<string>; cells: number }>;
  hostileMarkers: Marker[];
  markers: Marker[];
}

function scanProvinces(): Map<number, ProvinceScan> {
  const { cells, features, markers } = pack;
  const scans = new Map<number, ProvinceScan>();
  const scanOf = (provinceId: number): ProvinceScan => {
    let scan = scans.get(provinceId);
    if (!scan) {
      scan = {
        biomes: new Map(),
        maxH: 0,
        hasRiver: false,
        hasLake: false,
        deposits: new Map(),
        hostileMarkers: [],
        markers: []
      };
      scans.set(provinceId, scan);
    }
    return scan;
  };

  for (const cell of cells.i) {
    if (cells.h[cell] < 20) continue;
    const provinceId = cells.province[cell];
    if (!provinceId) continue;
    const scan = scanOf(provinceId);
    const biome = cells.biome[cell];
    scan.biomes.set(biome, (scan.biomes.get(biome) ?? 0) + 1);
    scan.maxH = Math.max(scan.maxH, cells.h[cell]);
    if (cells.r[cell] > 0) scan.hasRiver = true;
    const feature = features[cells.f[cell]];
    if (feature?.type === "lake") scan.hasLake = true;
    const goodId = cells.good[cell];
    if (goodId) {
      const good = Goods.get(goodId);
      if (good) {
        const commodity = commodityOfGood(good.name, good.tags);
        if (commodity) {
          const deposit = scan.deposits.get(commodity) ?? { goods: new Set<string>(), cells: 0 };
          deposit.goods.add(good.name);
          deposit.cells += 1;
          scan.deposits.set(commodity, deposit);
        }
      }
    }
  }

  for (const marker of markers) {
    if (marker.hidden) continue;
    const provinceId = cells.province[marker.cell];
    if (!provinceId) continue;
    const scan = scanOf(provinceId);
    scan.markers.push(marker);
    if (isDangerMarkerType(marker.type) && HOSTILE_MARKER_TYPES.includes(marker.type)) scan.hostileMarkers.push(marker);
  }
  return scans;
}

function dominantBiome(scan: ProvinceScan): number {
  let best = 4;
  let count = -1;
  scan.biomes.forEach((size, biome) => {
    if (biome > 0 && size > count) {
      count = size;
      best = biome;
    }
  });
  return best;
}

/** The state's provinces as kingdom provinces, with derived terrain, features and deposits */
export function territoryOf(stateId: number): KingdomProvince[] {
  const state = pack.states[stateId];
  if (!state || state.removed) return [];
  const scans = scanProvinces();
  const provinces: KingdomProvince[] = [];
  for (const province of pack.provinces) {
    if (!province || province.removed || province.state !== stateId) continue;
    const scan = scans.get(province.i);
    const terrain = scan ? terrainOf(scan.maxH, dominantBiome(scan)) : "plains";
    const hasRiver = scan?.hasRiver ?? false;
    const hasLake = scan?.hasLake ?? false;

    let feature: KingdomProvince["feature"];
    let featureLabel: string | undefined;
    let resourceCommodity: HexCommodity | undefined;
    for (const marker of scan?.markers ?? []) {
      const derived = markerFeature(marker.type);
      if (derived && (!feature || featurePriority(derived.feature) < featurePriority(feature))) {
        feature = derived.feature as KingdomProvince["feature"];
        featureLabel = derived.label;
      }
    }
    const resource = scan?.deposits.get("lumber") ?? scan?.deposits.get("ore") ?? scan?.deposits.get("stone");
    if (resource && (!feature || featurePriority("resource") < featurePriority(feature))) {
      feature = "resource";
      featureLabel = `Resource (${[...resource.goods].join(", ")})`;
      resourceCommodity = (["lumber", "ore", "stone"] as const).find(kind => scan?.deposits.get(kind)) ?? "lumber";
    }

    const deposits = [...(scan?.deposits ?? [])]
      .map(([commodity, deposit]) => ({ commodity, goods: [...deposit.goods].sort(), cells: deposit.cells }))
      .sort((a, b) => b.cells - a.cells);

    provinces.push({
      id: `province:${province.i}`,
      name: province.name,
      claimed: true,
      cleared: (scan?.hostileMarkers.length ?? 0) === 0,
      terrain,
      hasRiver,
      hasLake,
      feature,
      featureLabel,
      resourceCommodity,
      deposits,
      improvements: scan?.deposits.has("food") ? ["farmlandCandidate"] : []
    });
  }
  return provinces;
}

export interface SettlementSummary {
  burgId: number;
  name: string;
  people: number;
  type: SettlementType;
  consumption: number;
  capital: boolean;
}

/** Yield of a deposit when worked: 2 for the province's designated Resource commodity, else 1 */
export function provinceYield(province: KingdomProvince, commodity: Commodity): number {
  return province.feature === "resource" && province.resourceCommodity === commodity ? 2 : 1;
}

/** The commodity a Work Site in this province produces, if one is established */
export function workedCommodity(province: KingdomProvince, improvements: string[]): HexCommodity | null {
  const tagged = improvements.find(improvement => improvement.startsWith("workSite:"));
  if (tagged) {
    const commodity = tagged.slice("workSite:".length);
    if (commodity === "lumber" || commodity === "ore" || commodity === "stone") return commodity;
  }
  if (improvements.includes("workSite")) {
    if (province.resourceCommodity) return province.resourceCommodity;
    return (["lumber", "ore", "stone"] as const).find(c => province.deposits?.some(d => d.commodity === c)) ?? null;
  }
  return null;
}

/** The state's burgs as Kingmaker settlements, typed by population */
export function settlementsOf(stateId: number): SettlementSummary[] {
  const state = pack.states[stateId];
  if (!state) return [];
  const { scale, urbanization } = options.map.units.population;
  return pack.burgs
    .filter(burg => burg.state === stateId && !burg.removed)
    .map(burg => {
      const people = Math.round((burg.population || 0) * scale * urbanization.rate);
      const type = settlementTypeByPopulation(people);
      return {
        burgId: burg.i,
        name: burg.name ?? `Burg ${burg.i}`,
        people,
        type,
        consumption: { village: 1, town: 2, city: 4, metropolis: 6 }[type],
        capital: state.capital === burg.i
      };
    })
    .sort((a, b) => Number(b.capital) - Number(a.capital) || b.people - a.people);
}

function relationsOf(state: State): { name: string; dc: number }[] {
  const relations: { name: string; dc: number }[] = [];
  for (const neighborId of state.neighbors ?? []) {
    const neighbor = pack.states[neighborId];
    if (!neighborId || !neighbor || neighbor.removed) continue;
    const attitude = state.diplomacy?.[neighborId];
    if (attitude !== "Ally" && attitude !== "Friendly" && attitude !== "Neutral") continue;
    const cells = neighbor.cells ?? 0;
    const dc = cells < 100 ? 12 : cells < 300 ? 18 : cells < 600 ? 24 : cells < 1200 ? 28 : 32;
    relations.push({ name: neighbor.name, dc });
  }
  return relations;
}

function charterHint(state: State): CharterId {
  const attitudes = (state.neighbors ?? []).map(neighbor => state.diplomacy?.[neighbor]).filter(Boolean);
  if (attitudes.includes("Vassal")) return "grant";
  if (attitudes.includes("Suzerain") || attitudes.includes("Ally")) return "expansion";
  return "open";
}

function heartlandHint(state: State, provinces: KingdomProvince[]): HeartlandId {
  const capitalBurg = pack.burgs[state.capital];
  const capitalProvince = capitalBurg
    ? provinces.find(province => province.id === `province:${pack.cells.province[capitalBurg.cell]}`)
    : undefined;
  if (capitalProvince?.hasLake) return "lake";
  if (capitalProvince?.hasRiver) return "river";
  if (capitalProvince?.feature === "ruins") return "ruins";
  if (capitalProvince?.terrain === "mountains") return "mountain";
  if (capitalProvince?.terrain === "swamps") return "swamp";
  if (capitalProvince?.terrain === "forests") return "forest";
  if (capitalProvince?.terrain === "hills") return "hill";
  return "plain";
}

export function scoreFromSelections(
  charter: CharterId,
  government: GovernmentId,
  heartland: HeartlandId
): Record<KingdomAbility, number> {
  const boosts: Record<KingdomAbility, number> = { culture: 0, economy: 0, loyalty: 0, stability: 0 };
  const add = (ability: KingdomAbility): void => {
    boosts[ability] += 1;
  };
  const charterDef = CHARTERS[charter];
  charterDef.boosts.forEach(add);
  const governmentDef = GOVERNMENTS[government];
  governmentDef.boosts.forEach(add);
  add(HEARTLANDS[heartland].boost);
  // Kingmaker flaw
  if (charterDef.flaw) boosts[charterDef.flaw] -= 1;
  const abilities = { culture: 10, economy: 10, loyalty: 10, stability: 10 } as Record<KingdomAbility, number>;
  (Object.keys(abilities) as KingdomAbility[]).forEach(ability => {
    abilities[ability] = 10 + 2 * boosts[ability];
  });
  return abilities;
}

export function seededProficiencies(government: GovernmentId): Partial<Record<KingdomSkill, "trained">> {
  const proficiencies: Partial<Record<KingdomSkill, "trained">> = {};
  const train = (skill: KingdomSkill): void => {
    proficiencies[skill] = "trained";
  };
  GOVERNMENTS[government].skills.forEach(train);
  const trained = new Set(Object.keys(proficiencies) as KingdomSkill[]);
  for (const role of DEFAULT_INVESTED) {
    const pick = LEADERSHIP_ROLES[role].skillPick.find(skill => !trained.has(skill));
    if (pick) {
      train(pick);
      trained.add(pick);
    }
  }
  return proficiencies;
}

/** Heuristic sources for the two remaining ability boosts, shown as hints during creation */
export interface SeedHints {
  culture: { label: string; fraction: number };
  economy: { label: string; fraction: number };
  loyalty: { label: string; fraction: number };
  stability: { label: string; fraction: number };
}

export function suggestKingdom(stateId: number): {
  sheet: Partial<KingdomSheet>;
  hints: SeedHints;
  provinces: KingdomProvince[];
  settlements: SettlementSummary[];
} {
  const state = pack.states[stateId];
  if (!state || state.removed) throw new Error(`No state ${stateId}`);

  const provinces = territoryOf(stateId);
  const settlements = settlementsOf(stateId);
  const charter = charterHint(state);
  const government: GovernmentId = FORM_TO_GOVERNMENT[state.form ?? "Monarchy"] ?? "feudalism";
  const heartland = heartlandHint(state, provinces);

  const hostile = provinces.reduce((sum, province) => sum + (province.cleared ? 0 : 1), 0);
  const accounts = Accounts.ofState(stateId);
  const stability = Stability.get(stateId);
  const development = Development.getAverages(pack.cells.state)[stateId];
  const corruptionPct = Corruption.ofState(state, state.economy.collected);

  const prosperity = accounts?.prosperity ?? 0.5;
  const loyaltyFraction = stability?.stability ?? 0.5;
  const stabilityFraction = development != null ? clamp(development / 100, 0, 1) : 0.5;
  const rural = state.rural ?? 0;
  const urban = state.urban ?? 0;
  const cultureFraction = clamp((urban / Math.max(1, urban + rural)) * 2.5, 0, 1);

  // Founding development: stability is the chance a province's commodity is already worked;
  // prosperity + stability decide how much farmland is already established.
  const farmlandChance = clamp((prosperity + loyaltyFraction) / 2, 0, 1);
  for (const province of provinces) {
    const commodity = (["lumber", "ore", "stone"] as const).find(c =>
      province.deposits?.some(deposit => deposit.commodity === c)
    );
    if (commodity && rand() < loyaltyFraction) {
      province.improvements = [
        ...province.improvements.filter(improvement => !improvement.startsWith("workSite")),
        `workSite:${province.resourceCommodity ?? commodity}`
      ];
    }
    if (province.deposits?.some(deposit => deposit.commodity === "food")) {
      province.improvements = [
        ...province.improvements.filter(
          improvement => improvement !== "farmlandCandidate" && improvement !== "farmland"
        ),
        rand() < farmlandChance ? "farmland" : "farmlandCandidate"
      ];
    }
  }

  const shantyBurgs = pack.burgs.filter(
    burg => burg.state === stateId && !burg.removed && (burg.shanty ?? 0) > 0
  ).length;
  const burgCount = Math.max(1, settlements.length);

  const levelHint = settlements.some(settlement => settlement.type === "metropolis")
    ? 15
    : settlements.some(settlement => settlement.type === "city")
      ? 9
      : settlements.some(settlement => settlement.type === "town")
        ? 3
        : 1;

  const ruins = {
    corruption: { points: clamp(Math.round((corruptionPct / 40) * 9), 0, 9), threshold: 10, penalty: 0 },
    crime: { points: clamp(Math.round((shantyBurgs / burgCount) * 9), 0, 9), threshold: 10, penalty: 0 },
    decay: { points: clamp(Math.round((1 - prosperity) * 9), 0, 9), threshold: 10, penalty: 0 },
    strife: { points: clamp(Math.round((1 - loyaltyFraction) * 9), 0, 9), threshold: 10, penalty: 0 }
  };

  const sheet: Partial<KingdomSheet> = {
    version: 1,
    name: state.name,
    level: clamp(levelHint, 1, 20),
    xp: 0,
    charter,
    government,
    heartland,
    abilities: scoreFromSelections(charter, government, heartland),
    proficiencies: seededProficiencies(government),
    feats: [GOVERNMENTS[government].feat],
    leaders: Object.fromEntries(
      (Object.keys(LEADERSHIP_ROLES) as (keyof typeof LEADERSHIP_ROLES)[]).map(role => [
        role,
        { name: "", isPc: false, invested: DEFAULT_INVESTED.includes(role) }
      ])
    ),
    fameInfamy: "fame",
    famePoints: 0,
    rp: 0,
    bonusDice: 0,
    penaltyDice: 0,
    commodities: { food: 0, lumber: 0, luxuries: 0, ore: 0, stone: 0 },
    unrest: clamp(Math.floor(hostile / 3) + (state.alert != null && state.alert >= 2 ? 1 : 0), 0, 15),
    ruins,
    provinces: Object.fromEntries(provinces.map(province => [province.id, province])),
    relations: relationsOf(state),
    tradeAgreements: [],
    turn: 1,
    phase: "upkeep",
    turnFlags: {},
    modifiers: [],
    activeEvents: [],
    milestones: [],
    log: []
  };

  return {
    sheet,
    hints: {
      culture: { label: "urban share", fraction: cultureFraction },
      economy: { label: "prosperity", fraction: prosperity },
      loyalty: { label: "stability", fraction: loyaltyFraction },
      stability: { label: "development", fraction: stabilityFraction }
    },
    provinces,
    settlements
  };
}
