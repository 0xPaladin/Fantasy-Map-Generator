// Cross-layer link cleanup shared by the PF2e kingdom and PF1e downtime models.
// Kept separate so the downtime model does not import the whole kingdom module.

import { Pack } from "@/model/graph/pack-generator";

/** Drop settlement → burg-building links after a burg building is sold or removed */
export function clearDowntimeLinks(burgId: number, buildingId: string): void {
  const settlement = pack.burgs[burgId]?.kingdom;
  if (!settlement) return;
  let changed = false;
  for (const instance of settlement.structures) {
    if (instance.downtimeBuildingId !== buildingId) continue;
    delete instance.downtimeBuildingId;
    changed = true;
  }
  if (changed) Pack.markChanged();
}
