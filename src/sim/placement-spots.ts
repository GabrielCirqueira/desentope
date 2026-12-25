import { SLOPES } from '../config/footprints';
import { PLAZA_BASE } from '../config/layout';
import {
  AREA_CENTERS,
  AREA_HALF_METERS,
  EDGE_MARGIN_METERS,
  PLACEMENT,
  PROP_SPOTS,
} from '../config/placement';
import { PLAYER_START } from '../config/player';
import { stepHeight } from './player';
import { regionData } from './region-data';

// TODO(186): o sorteio dos alvos ainda é só da praça; a feira e o parque ganham o deles nos tópicos 186 e 191.
const PLAZA = regionData('plaza');

export interface Point {
  x: number;
  z: number;
}

export interface Spot extends Point {
  kind: 'loose' | 'dirt';
  y: number;
  /** Só a sujeira em pé. */
  rotationY: number | null;
}

const CELL_METERS = 0.25;
const key = (i: number, j: number): string => `${i},${j}`;

/** Pontos onde se chega andando a partir do começo, em casas de 25 cm. Feito uma vez só. */
let reachable: Set<string> | null = null;

function floodReachable(): Set<string> {
  const found = new Set<string>();
  const start: [number, number] = [
    Math.round(PLAYER_START.x / CELL_METERS),
    Math.round(PLAYER_START.z / CELL_METERS),
  ];
  const heights = new Map([[key(...start), PLAYER_START.y as number]]);
  const queue = [start];
  for (let at = queue.pop(); at; at = queue.pop()) {
    found.add(key(...at));
    const from = heights.get(key(...at)) ?? 0;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const next: [number, number] = [at[0] + di, at[1] + dj];
      if (heights.has(key(...next))) continue;
      const height = stepHeight(PLAZA, next[0] * CELL_METERS, next[1] * CELL_METERS, from);
      if (height === null) continue;
      heights.set(key(...next), height);
      queue.push(next);
    }
  }
  return found;
}

/** Há, a menos de 1,8 m, um ponto onde a pessoa chega andando? */
export function isReachable({ x, z }: Point): boolean {
  reachable ??= floodReachable();
  const span = Math.ceil(PLACEMENT.reachMeters / CELL_METERS);
  const ci = Math.round(x / CELL_METERS);
  const cj = Math.round(z / CELL_METERS);
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      const near = Math.hypot(i, j) * CELL_METERS <= PLACEMENT.reachMeters;
      if (near && reachable.has(key(ci + i, cj + j))) return true;
    }
  }
  return false;
}

/** Em que área o ponto cai, com folga da borda? -1 se em nenhuma. */
function areaOf(x: number, z: number): number {
  const limit = AREA_HALF_METERS - EDGE_MARGIN_METERS.loose;
  return AREA_CENTERS.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= limit && Math.abs(z - cz) <= limit,
  );
}

/** Lugares de propósito junto dos enfeites do mapa, por área. */
export function findSpots(): Spot[][] {
  const spots: Spot[][] = AREA_CENTERS.map(() => []);
  for (const item of PLAZA_BASE.items) {
    const [px, , pz] = item.position;
    const cos = Math.cos(item.rotationY);
    const sin = Math.sin(item.rotationY);
    for (const spot of PROP_SPOTS) {
      if (spot.prop !== item.model) continue;
      const x = px + cos * spot.x + sin * spot.z;
      const z = pz - sin * spot.x + cos * spot.z;
      // O ponto, não o enfeite, decide a área: um enfeite na quina tem pontos nas duas.
      spots[areaOf(x, z)]?.push({
        kind: spot.kind,
        x,
        z,
        y: spot.y,
        rotationY: spot.facing === undefined ? null : item.rotationY + spot.facing,
      });
    }
  }
  return spots;
}

/** Onde cada escada e rampa deixa a pessoa na praça baixa. */
export function accessPoints(): Point[] {
  return PLAZA_BASE.items.flatMap((item): Point[] => {
    const slope = SLOPES[item.model];
    if (!slope) return [];
    const [x, , z] = item.position;
    const reach = slope.depthMeters + 0.5;
    return [{ x: x + Math.sin(item.rotationY) * reach, z: z + Math.cos(item.rotationY) * reach }];
  });
}
