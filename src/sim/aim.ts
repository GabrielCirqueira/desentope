import { CAMERA } from '../config/camera';
import { PILE } from '../config/pile';
import { getFreeSpace } from './backpack';
import { getPendingRares } from './rares';
import type { GameState } from './state';
import { getStats } from './stats';

export interface Point {
  x: number;
  y: number;
  z: number;
}

export type Crosshair = 'none' | 'pull' | 'full';

interface Ray {
  origin: Point;
  direction: Point;
}

const ray: Ray = { origin: { x: 0, y: 0, z: 0 }, direction: { x: 0, y: 0, z: 0 } };
const scratch: Point = { x: 0, y: 0, z: 0 };

function eyeRay({ player }: GameState): Ray {
  ray.origin.x = player.x;
  ray.origin.y = player.y + CAMERA.eyeHeightMeters;
  ray.origin.z = player.z;
  ray.direction.x = -Math.sin(player.yaw) * Math.cos(player.pitch);
  ray.direction.y = Math.sin(player.pitch);
  ray.direction.z = -Math.cos(player.yaw) * Math.cos(player.pitch);
  return ray;
}

/** Distância até a lateral do cilindro, ou infinito. */
function hitSide({ origin, direction }: Ray, bottom: number, top: number): number {
  const a = direction.x ** 2 + direction.z ** 2;
  const b = 2 * (origin.x * direction.x + origin.z * direction.z);
  const c = origin.x ** 2 + origin.z ** 2 - PILE.radiusMeters ** 2;
  const disc = b ** 2 - 4 * a * c;
  if (a < 1e-9 || disc < 0) return Number.POSITIVE_INFINITY;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  const y = origin.y + direction.y * t;
  return t > 0 && y >= bottom && y <= top ? t : Number.POSITIVE_INFINITY;
}

/** Distância até a tampa de cima, ou infinito. */
function hitTop({ origin, direction }: Ray, top: number): number {
  if (direction.y >= 0) return Number.POSITIVE_INFINITY;
  const t = (top - origin.y) / direction.y;
  const radius = Math.hypot(origin.x + direction.x * t, origin.z + direction.z * t);
  return t > 0 && radius <= PILE.radiusMeters ? t : Number.POSITIVE_INFINITY;
}

/** Cruza o olhar com um cilindro, sem testar contra a malha. Escreve o ponto em `out`. */
export function aimAtPile(state: GameState, out: Point = scratch): boolean {
  if (state.finished) return false;
  const water = state.waterMeters;
  const top = water + PILE.aimTopAboveWaterMeters;
  const look = eyeRay(state);
  const t = Math.min(hitSide(look, water - PILE.aimBottomBelowWaterMeters, top), hitTop(look, top));
  if (t > PILE.reachMeters) return false;
  out.x = look.origin.x + look.direction.x * t;
  out.y = look.origin.y + look.direction.y * t;
  out.z = look.origin.z + look.direction.z * t;
  return true;
}

export function getCrosshair(state: GameState): Crosshair {
  if (state.finale.stage === 'draining' || !aimAtPile(state)) return 'none';
  if (state.finale.stage === 'plug') return 'pull';
  // Raro não ocupa mochila: mesmo cheia, dá para pegá-lo.
  if (getPendingRares(state).length > 0) return 'pull';
  return getFreeSpace(state, getStats(state.levels).capacity) === 0 ? 'full' : 'pull';
}
