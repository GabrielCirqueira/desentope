import { type Collider, SIDEWALK_COLLIDERS, WALK_AREA } from '../config/colliders';
import { PLAYER } from '../config/player';
import { WORLD } from '../config/world';

const margin = PLAYER.radiusMeters;

function hits(collider: Collider, x: number, z: number): boolean {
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

function sidewalkHeight(x: number, z: number): number | null {
  const reach = Math.max(Math.abs(x), Math.abs(z));
  const inside =
    reach >= WALK_AREA.sidewalkInnerMeters + margin &&
    reach <= WALK_AREA.sidewalkOuterMeters - margin;
  if (!inside || SIDEWALK_COLLIDERS.some((collider) => hits(collider, x, z))) return null;
  return WORLD.sidewalkHeightMeters;
}

function platformHeight(x: number, z: number, deck: number): number | null {
  const radius = Math.hypot(x, z);
  const inside =
    radius >= WALK_AREA.platformInnerMeters + margin &&
    radius <= WALK_AREA.platformOuterMeters - margin;
  return inside ? deck : null;
}

/** Faixa inclinada entre a plataforma e a calçada. As pontas se sobrepõem às duas. */
function rampHeight(x: number, z: number, deck: number): number | null {
  const start = WALK_AREA.platformOuterMeters - margin * 2;
  const end = WALK_AREA.sidewalkInnerMeters + margin * 2;
  if (Math.abs(x) > WALK_AREA.rampHalfWidthMeters - margin || z < start || z > end) return null;
  const along = (z - WALK_AREA.platformOuterMeters) / WORLD.rampRunMeters;
  return deck + (WORLD.sidewalkHeightMeters - deck) * Math.max(0, Math.min(1, along));
}

/** Altura do chão no ponto, ou null se não dá para ficar ali. */
export function groundHeightAt(x: number, z: number, platformMeters: number): number | null {
  const deck = platformMeters + WORLD.platformDeckMeters;
  return platformHeight(x, z, deck) ?? rampHeight(x, z, deck) ?? sidewalkHeight(x, z);
}
