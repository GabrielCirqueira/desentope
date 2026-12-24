// O que na grade do lodo conta para o placar: só o chão em que a pessoa consegue ficar.
import { AREA_CENTERS, AREA_HALF_METERS } from '../config/placement';
import { SLUDGE, SLUDGE_ZONES } from '../config/sludge';
import { canStandAt } from './player';

export const CELL_METERS = SLUDGE.meters / SLUDGE.gridSize;
/** Casa fora do alcance: não conta. */
export const NO_ZONE = -1;

export const cellX = (i: number): number => SLUDGE.originX + (i + 0.5) * CELL_METERS;
export const cellZ = (j: number): number => SLUDGE.originZ + (j + 0.5) * CELL_METERS;

function zoneAt(x: number, z: number): number {
  if (!canStandAt(x, z)) return NO_ZONE;
  const area = AREA_CENTERS.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= AREA_HALF_METERS && Math.abs(z - cz) <= AREA_HALF_METERS,
  );
  return area < 0 ? SLUDGE_ZONES - 1 : area;
}

let zones: Int8Array | null = null;

/** A zona de cada casa. O mapa não muda: calcula uma vez só. */
export function getZones(): Int8Array {
  if (zones) return zones;
  const size = SLUDGE.gridSize;
  zones = new Int8Array(size * size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) zones[j * size + i] = zoneAt(cellX(i), cellZ(j));
  }
  return zones;
}
