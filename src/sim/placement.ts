import { AREAS } from '../config/areas';
import { SLOPES } from '../config/footprints';
import { PLAZA_BASE } from '../config/layout';
import type { ModelName } from '../config/models';
import {
  AREA_CENTERS,
  AREA_HALF_METERS,
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  EDGE_MARGIN_METERS,
  FLOATING_MODELS,
  LOOSE_MODELS,
  PILE_MODELS,
  PLACEMENT,
  PROP_SPOTS,
  START_CLEAR,
  START_PATH,
  TARGET_RADIUS_METERS,
} from '../config/placement';
import { PLAYER_START } from '../config/player';
import type { TargetKind } from '../config/targets';
import { GROUND } from './ground';
import { OBSTACLES } from './obstacles';
import { stepHeight } from './player';
import { randomAt } from './random';
import type { Target } from './targets';

interface Point {
  x: number;
  z: number;
}

interface Spot extends Point {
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
      const height = stepHeight(next[0] * CELL_METERS, next[1] * CELL_METERS, from);
      if (height === null) continue;
      heights.set(key(...next), height);
      queue.push(next);
    }
  }
  return found;
}

/** Há, a menos de 1,8 m, um ponto onde a pessoa chega andando? */
function isReachable({ x, z }: Point): boolean {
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

function createRng(seed: number): () => number {
  let index = 0;
  return () => randomAt(seed, index++);
}

const pick = <T>(list: readonly T[], rng: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(rng() * list.length))] as T;

function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a.x + t * dx), p.z - (a.z + t * dz));
}

/** Na frente de quem começa não nasce monte nem objeto grande: a primeira faixa sai limpa. */
function blocksStart(p: Point, radius: number): boolean {
  const { lengthMeters, halfWidthMeters } = START_CLEAR;
  const forwardX = -Math.sin(PLAYER_START.yaw);
  const forwardZ = -Math.cos(PLAYER_START.yaw);
  const end = {
    x: PLAYER_START.x + forwardX * lengthMeters,
    z: PLAYER_START.z + forwardZ * lengthMeters,
  };
  return distanceToSegment(p, PLAYER_START, end) < halfWidthMeters + radius;
}

/** Onde cada escada e rampa deixa a pessoa na praça baixa. */
function accessPoints(): Point[] {
  return PLAZA_BASE.items.flatMap((item): Point[] => {
    const slope = SLOPES[item.model];
    if (!slope) return [];
    const [x, , z] = item.position;
    const reach = slope.depthMeters + 0.5;
    return [{ x: x + Math.sin(item.rotationY) * reach, z: z + Math.cos(item.rotationY) * reach }];
  });
}

/** Em que área o ponto cai, com folga da borda? -1 se em nenhuma. */
function areaOf(x: number, z: number): number {
  const limit = AREA_HALF_METERS - EDGE_MARGIN_METERS.loose;
  return AREA_CENTERS.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= limit && Math.abs(z - cz) <= limit,
  );
}

/** Lugares de propósito junto dos enfeites do mapa, por área. */
function findSpots(): Spot[][] {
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

interface Context {
  rng: () => number;
  center: Point;
  drain: Point;
  /** Montes e objetos grandes já postos, que pedem distância uns dos outros. */
  heavy: Point[];
  placed: Point[];
  path: readonly [Point, Point];
  spacing: number;
  drainSpacing: number;
}

function randomPoint(ctx: Context, kind: TargetKind): Point {
  const reach = AREA_HALF_METERS - EDGE_MARGIN_METERS[kind];
  return {
    x: ctx.center.x + (ctx.rng() * 2 - 1) * reach,
    z: ctx.center.z + (ctx.rng() * 2 - 1) * reach,
  };
}

/** Cabe aqui, sem bater no cenário nem nos outros, e a pessoa alcança? */
function fits(ctx: Context, p: Point, kind: TargetKind): boolean {
  if (OBSTACLES.hits(p.x, p.z) || GROUND.heightAt(p.x, p.z) !== 0) return false;
  const radius = TARGET_RADIUS_METERS[kind];
  // Os lados do monte ou do objeto também não podem entrar no cenário.
  if (kind !== 'loose') {
    for (const [dx, dz] of [
      [radius, 0],
      [-radius, 0],
      [0, radius],
      [0, -radius],
    ] as const) {
      if (OBSTACLES.hits(p.x + dx, p.z + dz)) return false;
    }
  }
  if (kind !== 'loose' && kind !== 'dirt' && blocksStart(p, radius)) return false;
  if (distanceToSegment(p, ctx.path[0], ctx.path[1]) < PLACEMENT.pathClearMeters) return false;
  if (Math.hypot(p.x - ctx.drain.x, p.z - ctx.drain.z) < radius + 0.6) return false;
  return isReachable(p);
}

const apart = (list: readonly Point[], p: Point, meters: number): boolean =>
  list.every((other) => Math.hypot(p.x - other.x, p.z - other.z) >= meters);

/** Monte ou objeto grande: espaçado dos outros, e as distâncias encolhem se não couber. */
function placeHeavy(ctx: Context, kind: 'pile' | 'big'): Point {
  for (let round = 0; round < 12; round++) {
    for (let i = 0; i < PLACEMENT.attempts; i++) {
      const p = randomPoint(ctx, kind);
      const farFromDrain = Math.hypot(p.x - ctx.drain.x, p.z - ctx.drain.z) >= ctx.drainSpacing;
      if (farFromDrain && apart(ctx.heavy, p, ctx.spacing) && fits(ctx, p, kind)) return p;
    }
    ctx.spacing *= PLACEMENT.shrinkFactor;
    ctx.drainSpacing *= PLACEMENT.shrinkFactor;
  }
  // Sem lugar com a folga pedida: aceita o primeiro que não bate em nada.
  for (let i = 0; i < PLACEMENT.attempts * 5; i++) {
    const p = randomPoint(ctx, kind);
    if (fits(ctx, p, kind)) return p;
  }
  return { ...ctx.center };
}

/** Sujeira e solto: só pedem para não pisar em monte, objeto grande e nos outros. */
function placeLight(ctx: Context, kind: 'dirt' | 'loose'): Point {
  const gap = kind === 'dirt' ? 0.9 : 0.4;
  for (let i = 0; i < PLACEMENT.attempts * 5; i++) {
    const p = randomPoint(ctx, kind);
    const clear = ctx.heavy.every(
      (h) =>
        Math.hypot(p.x - h.x, p.z - h.z) >= TARGET_RADIUS_METERS.pile + TARGET_RADIUS_METERS[kind],
    );
    if (clear && apart(ctx.placed, p, gap) && fits(ctx, p, kind)) return p;
  }
  return { ...ctx.center };
}

function setTarget(
  target: Target,
  p: Point,
  model: ModelName,
  rng: () => number,
  extra: { y?: number; rotationY?: number; upright?: boolean } = {},
): void {
  target.model = model;
  target.x = p.x;
  target.z = p.z;
  target.y = extra.y ?? GROUND.heightAt(p.x, p.z) ?? 0;
  target.rotationY = extra.rotationY ?? rng() * 2 * Math.PI;
  target.upright = extra.upright ?? false;
  target.floats = target.kind === 'loose' && FLOATING_MODELS.includes(model);
}

/** Pontos de um tipo de lugar de propósito, que a pessoa alcança. */
function usableSpots(spots: readonly Spot[], kind: Spot['kind']): Spot[] {
  return spots.filter((spot) => spot.kind === kind && isReachable(spot));
}

function createContext(area: number, rng: () => number): Context {
  const [cx, cz] = AREA_CENTERS[area] ?? [0, 0];
  const center = { x: cx, z: cz };
  const from = accessPoints().reduce((best, a) =>
    Math.hypot(a.x - cx, a.z - cz) < Math.hypot(best.x - cx, best.z - cz) ? a : best,
  );
  return {
    rng,
    center,
    drain: center,
    heavy: [],
    placed: [],
    path: [from, center],
    spacing: PLACEMENT.pileSpacingMeters,
    drainSpacing: PLACEMENT.pileDrainMeters,
  };
}

/** Objetos grandes e depois montes: os maiores primeiro, para não faltar espaço. */
function placeHeavies(ctx: Context, group: AreaTargets, area: number): void {
  for (const big of group.big) {
    const p = placeHeavy(ctx, 'big');
    ctx.heavy.push(p);
    setTarget(big, p, pick(BIG_MODELS[area] ?? [], ctx.rng), ctx.rng);
  }
  for (const [i, pile] of group.pile.entries()) {
    const p = placeHeavy(ctx, 'pile');
    ctx.heavy.push(p);
    // O monte misto entra uma vez por área, a partir da terceira.
    const mixed = i === 0 && area >= PLACEMENT.mixedFromArea;
    const model = mixed ? 'mixed' : pick(PILE_MODELS[area] ?? [], ctx.rng);
    setTarget(pile, p, model, ctx.rng);
  }
}

/** Sujeira: as primeiras em pé nos enfeites, as outras no chão. */
function placeDirt(ctx: Context, group: AreaTargets, area: number, spots: readonly Spot[]): void {
  const upright = usableSpots(spots, 'dirt');
  for (const [i, dirt] of group.dirt.entries()) {
    const spot = upright[i];
    const p = spot ?? placeLight(ctx, 'dirt');
    ctx.placed.push(p);
    const model = pick(DIRT_MODELS[area] ?? [], ctx.rng);
    const extra = spot ? { y: spot.y, rotationY: spot.rotationY ?? 0, upright: true } : {};
    setTarget(dirt, p, model, ctx.rng, extra);
  }
}

/** O ponto `i` da fila à frente de quem começa (olhando para -z com o giro de partida). */
function startPathPoint(i: number, rng: () => number): Point {
  const { count, fromMeters, toMeters, jitterMeters } = START_PATH;
  const ahead = fromMeters + ((toMeters - fromMeters) * i) / Math.max(1, count - 1);
  const side = (rng() - 0.5) * 2 * jitterMeters;
  return { x: PLAYER_START.x + side, z: PLAYER_START.z - ahead };
}

/** Soltos: um quinto nos lugares de propósito, o resto espalhado. */
function placeLoose(ctx: Context, group: AreaTargets, area: number, spots: readonly Spot[]): void {
  const onSpots = usableSpots(spots, 'loose');
  const withSpot = onSpots.length > 0 ? Math.floor(group.loose.length * PLACEMENT.spotShare) : 0;
  const pathCount = area === START_PATH.area ? START_PATH.count : 0;
  for (const [i, target] of group.loose.entries()) {
    if (i < pathCount) {
      const p = startPathPoint(i, ctx.rng);
      ctx.placed.push(p);
      setTarget(target, p, pick(LOOSE_MODELS[area] ?? [], ctx.rng), ctx.rng);
      continue;
    }
    const spot = i < withSpot ? pick(onSpots, ctx.rng) : null;
    // Vários no mesmo lugar ficam espalhados em volta dele.
    const p = spot
      ? { x: spot.x + (ctx.rng() - 0.5) * 0.8, z: spot.z + (ctx.rng() - 0.5) * 0.8 }
      : placeLight(ctx, 'loose');
    ctx.placed.push(p);
    const model = pick(LOOSE_MODELS[area] ?? [], ctx.rng);
    setTarget(target, p, model, ctx.rng, spot ? { y: spot.y } : {});
  }
}

type AreaTargets = Record<TargetKind, Target[]>;

function groupByKind(targets: readonly Target[], area: number): AreaTargets {
  const group: AreaTargets = { loose: [], pile: [], big: [], dirt: [], drain: [] };
  for (const target of targets) if (target.area === area) group[target.kind].push(target);
  return group;
}

function placeArea(
  targets: readonly Target[],
  area: number,
  spots: readonly Spot[],
  rng: () => number,
): void {
  const ctx = createContext(area, rng);
  const group = groupByKind(targets, area);
  for (const drain of group.drain) setTarget(drain, ctx.center, DRAIN_MODEL, rng, { rotationY: 0 });
  placeHeavies(ctx, group, area);
  placeDirt(ctx, group, area, spots);
  placeLoose(ctx, group, area, spots);
}

/** Espalha todos os alvos pela praça. A mesma semente dá sempre a mesma praça. */
export function placeTargets(targets: Target[], seed: number): void {
  const rng = createRng(seed);
  const spots = findSpots();
  for (const area of AREAS.keys()) placeArea(targets, area, spots[area] ?? [], rng);
}
