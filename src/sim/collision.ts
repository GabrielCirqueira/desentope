import type { Collider } from '../config/colliders';
import { PLAYER } from '../config/player';

const margin = PLAYER.radiusMeters;

export function hits(collider: Collider, x: number, z: number): boolean {
  if (collider.kind === 'circle') {
    return Math.hypot(x - collider.x, z - collider.z) < collider.radius + margin;
  }
  return (
    x > collider.minX - margin &&
    x < collider.maxX + margin &&
    z > collider.minZ - margin &&
    z < collider.maxZ + margin
  );
}
