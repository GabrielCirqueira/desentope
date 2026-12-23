import { SIDEWALK_COLLIDERS, WALK_AREA } from '../config/colliders';
import { PLAYER } from '../config/player';
import { WORLD } from '../config/world';
import { hits } from './collision';
import { dryGroundAt } from './walkable-dry';

const margin = PLAYER.radiusMeters;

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

/** Altura do chão no ponto, ou null se não dá para ficar ali. `dry`: a praça já secou. */
export function groundHeightAt(
  x: number,
  z: number,
  platformMeters: number,
  dry = false,
): number | null {
  const deck = platformMeters + WORLD.platformDeckMeters;
  const above = platformHeight(x, z, deck) ?? rampHeight(x, z, deck) ?? sidewalkHeight(x, z);
  return above ?? (dry ? dryGroundAt(x, z) : null);
}
