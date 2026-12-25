// O que na grade do lodo conta para o placar: só o chão em que a pessoa consegue ficar.
import type { RegionId } from '../config/regions';
import { SLUDGE } from '../config/sludge';
import { canStandAt } from './player';
import type { RegionData } from './region-data';

export const CELL_METERS = SLUDGE.meters / SLUDGE.gridSize;
/** Casa fora do alcance: não conta. */
export const NO_ZONE = -1;

export const cellX = (i: number): number => SLUDGE.originX + (i + 0.5) * CELL_METERS;
export const cellZ = (j: number): number => SLUDGE.originZ + (j + 0.5) * CELL_METERS;

function zoneAt(data: RegionData, x: number, z: number): number {
  if (!canStandAt(data, x, z)) return NO_ZONE;
  const half = data.areaHalfMeters;
  const area = data.areaCenters.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= half && Math.abs(z - cz) <= half,
  );
  return area < 0 ? data.sludgeZones - 1 : area;
}

/** O mapa de cada região não muda: a zona de cada casa se calcula uma vez por região. */
const zonesByRegion = new Map<RegionId, Int8Array>();

/** A zona de cada casa. */
export function getZones(data: RegionData): Int8Array {
  const known = zonesByRegion.get(data.id);
  if (known) return known;
  const size = SLUDGE.gridSize;
  const zones = new Int8Array(size * size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) zones[j * size + i] = zoneAt(data, cellX(i), cellZ(j));
  }
  zonesByRegion.set(data.id, zones);
  return zones;
}
