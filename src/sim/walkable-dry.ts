import { type Collider, FLOOR_COLLIDERS, WALK_AREA } from '../config/colliders';
import { PLAYER } from '../config/player';
import { DRY_PLAZA, type Terrace } from '../config/world';
import { hits } from './collision';

const margin = PLAYER.radiusMeters;

/** Altura no topo ou na escada de um patamar, ou null fora dele. */
function terraceHeight(terrace: Terrace, x: number, z: number): number | null {
  const { centerX, centerZ, widthMeters, depthMeters, heightMeters, stairs } = terrace;
  const dx = x - centerX;
  const dz = z - centerZ;
  if (Math.abs(dx) <= widthMeters / 2 && Math.abs(dz) <= depthMeters / 2) return heightMeters;
  // Quanto se está para fora, no lado da escada, e de través a ela.
  const out = stairs.x * dx + stairs.z * dz - (stairs.x ? widthMeters : depthMeters) / 2;
  const across = stairs.x ? dz : dx;
  const run = DRY_PLAZA.stepDepthMeters * terrace.steps;
  if (out < 0 || out > run || Math.abs(across) > DRY_PLAZA.stairHalfWidthMeters) return null;
  return heightMeters * (1 - out / run);
}

const blocked = (colliders: readonly Collider[], x: number, z: number) =>
  colliders.some((collider) => hits(collider, x, z));

/** O piso da praça sem água: patamares, escadas, a grade do bueiro e o resto do chão. */
export function dryGroundAt(x: number, z: number): number | null {
  if (Math.max(Math.abs(x), Math.abs(z)) > WALK_AREA.floorHalfMeters - margin) return null;
  if (blocked(FLOOR_COLLIDERS, x, z)) return null;
  for (const terrace of DRY_PLAZA.terraces) {
    const height = terraceHeight(terrace, x, z);
    if (height !== null) return height;
  }
  return Math.hypot(x, z) < DRY_PLAZA.drainRadiusMeters ? DRY_PLAZA.drainHeightMeters : 0;
}
