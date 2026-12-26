import { PLAYER_START } from '#configuracao/jogador/corpo';
import { EDGE_MARGIN_METERS, PLACEMENT, PROP_SPOTS } from '#configuracao/lixo/espalhamento';
import { SLOPES } from '#configuracao/regioes/espaco-ocupado';
import { REGION_ENTRY, type RegionId } from '#configuracao/regioes/regioes';
import { stepHeight } from '#regras/jogador/jogador';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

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

/** Pontos onde se chega andando a partir do começo, em casas de 25 cm. Feito uma vez por região. */
const reachable = new Map<RegionId, Set<string>>();

/** De onde se começa a andar: o começo da praça ou, nas outras, a chegada pelo portão. */
export function entryPoint(data: RegionData): Point & { y: number } {
  if (!data.gate) return { x: PLAYER_START.x, z: PLAYER_START.z, y: PLAYER_START.y };
  const yaw = -data.gate.rotationY;
  return {
    x: data.gate.position[0] - Math.sin(yaw) * REGION_ENTRY.stepMeters,
    z: data.gate.position[2] - Math.cos(yaw) * REGION_ENTRY.stepMeters,
    y: data.gate.position[1],
  };
}

function floodReachable(data: RegionData): Set<string> {
  const found = new Set<string>();
  const entry = entryPoint(data);
  const start: [number, number] = [
    Math.round(entry.x / CELL_METERS),
    Math.round(entry.z / CELL_METERS),
  ];
  const heights = new Map([[key(...start), entry.y as number]]);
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
      const height = stepHeight(data, next[0] * CELL_METERS, next[1] * CELL_METERS, from);
      if (height === null) continue;
      heights.set(key(...next), height);
      queue.push(next);
    }
  }
  return found;
}

/** Há, a menos de 1,8 m, um ponto onde a pessoa chega andando? */
export function isReachable(data: RegionData, { x, z }: Point): boolean {
  let cells = reachable.get(data.id);
  if (!cells) {
    cells = floodReachable(data);
    reachable.set(data.id, cells);
  }
  const span = Math.ceil(PLACEMENT.reachMeters / CELL_METERS);
  const ci = Math.round(x / CELL_METERS);
  const cj = Math.round(z / CELL_METERS);
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      const near = Math.hypot(i, j) * CELL_METERS <= PLACEMENT.reachMeters;
      if (near && cells.has(key(ci + i, cj + j))) return true;
    }
  }
  return false;
}

/** Em que área o ponto cai, com folga da borda? -1 se em nenhuma. */
function areaOf(data: RegionData, x: number, z: number): number {
  const limit = data.areaHalfMeters - EDGE_MARGIN_METERS.loose;
  return data.areaCenters.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= limit && Math.abs(z - cz) <= limit,
  );
}

/** Lugares de propósito junto dos enfeites do mapa, por área. */
export function findSpots(data: RegionData): Spot[][] {
  const spots: Spot[][] = data.areaCenters.map(() => []);
  for (const item of data.layout.items) {
    const [px, , pz] = item.position;
    const cos = Math.cos(item.rotationY);
    const sin = Math.sin(item.rotationY);
    for (const spot of PROP_SPOTS) {
      if (spot.prop !== item.model) continue;
      const x = px + cos * spot.x + sin * spot.z;
      const z = pz - sin * spot.x + cos * spot.z;
      // O ponto, não o enfeite, decide a área: um enfeite na quina tem pontos nas duas.
      spots[areaOf(data, x, z)]?.push({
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
export function accessPoints(data: RegionData): Point[] {
  return data.layout.items.flatMap((item): Point[] => {
    const slope = SLOPES[item.model];
    if (!slope) return [];
    const [x, , z] = item.position;
    const reach = slope.depthMeters + 0.5;
    return [{ x: x + Math.sin(item.rotationY) * reach, z: z + Math.cos(item.rotationY) * reach }];
  });
}
