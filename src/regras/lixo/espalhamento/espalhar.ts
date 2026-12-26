import type { ModelName } from '#configuracao/cena/modelos';
import { MARKET_LOOSE_MODELS, MARKET_PILE_MODELS } from '#configuracao/feira/areas-da-feira';
import { PLAYER_START } from '#configuracao/jogador/corpo';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import {
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  EDGE_MARGIN_METERS,
  FLOATING_MODELS,
  LOOSE_MODELS,
  MARKET_BIG_MODELS,
  PARK_BIG_MODELS,
  PILE_MODELS,
  PLACEMENT,
  START_CLEAR,
  START_PATH,
  TARGET_RADIUS_METERS,
} from '#configuracao/lixo/espalhamento';
import type { TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { Target } from '#regras/lixo/alvos/alvos';
import {
  accessPoints,
  entryPoint,
  findSpots,
  isReachable,
  type Point,
  type Spot,
} from '#regras/lixo/espalhamento/lugares';
import { addDormantCans } from '#regras/objetos-grandes/latinhas-da-maquina';
import { randomAt } from '#regras/partida/sorteio';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

function createRng(seed: number): () => number {
  let index = 0;
  return () => randomAt(seed, index++);
}

/** O modelo de uma tabela por material: o principal, ou o segundo em parte dos casos. */
/**
 * O objeto grande da vez. Nas regiões de fora nenhum aparece mais de `bigMaxPerRegion` vezes:
 * passou do limite, sorteia entre os que ainda cabem. A praça sorteia como sempre.
 */
function pickBig(ctx: Context, target: Target): ModelName {
  const table = bigTable(ctx.data.id);
  const picked = pickModel(table, ctx, target);
  if (!ctx.data.gate) return picked;
  const used = ctx.bigUsed;
  const open = [...new Set(table.flat())].filter(
    (model) => (used.get(model) ?? 0) < PLACEMENT.bigMaxPerRegion,
  );
  const chosen = (used.get(picked) ?? 0) < PLACEMENT.bigMaxPerRegion ? picked : pick(open, ctx.rng);
  used.set(chosen, (used.get(chosen) ?? 0) + 1);
  return chosen;
}

/** A tabela de objetos grandes da região: a praça tem a dela. */
function bigTable(region: RegionId): readonly (readonly ModelName[])[] {
  if (region === 'market') return MARKET_BIG_MODELS;
  if (region === 'park') return PARK_BIG_MODELS;
  return BIG_MODELS;
}

/** Sorteia o modelo e anota no alvo o material dele: o da área ou o segundo dela. */
function pickModel<T>(table: readonly (readonly T[])[], ctx: Context, target: Target): T {
  const second = ctx.second !== null && ctx.rng() < PLACEMENT.secondMaterialShare;
  const material = second ? (ctx.second ?? 0) : ctx.material;
  target.material = AREAS[material]?.id ?? target.material;
  return pick(table[material] ?? [], ctx.rng);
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
function blocksStart(data: RegionData, p: Point, radius: number): boolean {
  // Só a praça tem a faixa livre de quem começa; nas outras a pessoa chega pelo portão.
  if (data.gate) return false;
  const { lengthMeters, halfWidthMeters } = START_CLEAR;
  const forwardX = -Math.sin(PLAYER_START.yaw);
  const forwardZ = -Math.cos(PLAYER_START.yaw);
  const end = {
    x: PLAYER_START.x + forwardX * lengthMeters,
    z: PLAYER_START.z + forwardZ * lengthMeters,
  };
  return distanceToSegment(p, PLAYER_START, end) < halfWidthMeters + radius;
}

interface Context {
  data: RegionData;
  /** Qual lista de modelos a área usa: a do material dela (índice da praça). */
  material: number;
  /** O segundo material da área (30% dos modelos), ou nulo. */
  second: number | null;
  rng: () => number;
  /** Quantas vezes cada objeto grande já apareceu na região. */
  bigUsed: Map<ModelName, number>;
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
  const reach = ctx.data.areaHalfMeters - EDGE_MARGIN_METERS[kind];
  return {
    x: ctx.center.x + (ctx.rng() * 2 - 1) * reach,
    z: ctx.center.z + (ctx.rng() * 2 - 1) * reach,
  };
}

/** Cabe aqui, sem bater no cenário nem nos outros, e a pessoa alcança? */
function fits(ctx: Context, p: Point, kind: TargetKind): boolean {
  const { obstacles, ground } = ctx.data;
  if (obstacles.hits(p.x, p.z) || ground.heightAt(p.x, p.z) !== 0) return false;
  const radius = TARGET_RADIUS_METERS[kind];
  // Os lados do monte ou do objeto também não podem entrar no cenário.
  if (kind !== 'loose') {
    for (const [dx, dz] of [
      [radius, 0],
      [-radius, 0],
      [0, radius],
      [0, -radius],
    ] as const) {
      if (obstacles.hits(p.x + dx, p.z + dz)) return false;
    }
  }
  if (kind !== 'loose' && kind !== 'dirt' && blocksStart(ctx.data, p, radius)) return false;
  if (distanceToSegment(p, ctx.path[0], ctx.path[1]) < PLACEMENT.pathClearMeters) return false;
  if (Math.hypot(p.x - ctx.drain.x, p.z - ctx.drain.z) < radius + 0.6) return false;
  return isReachable(ctx.data, p);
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
  data: RegionData,
  target: Target,
  p: Point,
  model: ModelName,
  rng: () => number,
  extra: { y?: number; rotationY?: number; upright?: boolean } = {},
): void {
  target.model = model;
  target.x = p.x;
  target.z = p.z;
  target.y = extra.y ?? data.ground.heightAt(p.x, p.z) ?? 0;
  target.rotationY = extra.rotationY ?? rng() * 2 * Math.PI;
  target.upright = extra.upright ?? false;
  target.floats = target.kind === 'loose' && FLOATING_MODELS.includes(model);
}

/** Pontos de um tipo de lugar de propósito, que a pessoa alcança. */
function usableSpots(data: RegionData, spots: readonly Spot[], kind: Spot['kind']): Spot[] {
  return spots.filter((spot) => spot.kind === kind && isReachable(data, spot));
}

function createContext(
  data: RegionData,
  area: number,
  rng: () => number,
  bigUsed: Map<ModelName, number>,
): Context {
  const [cx, cz] = data.areaCenters[area] ?? [0, 0];
  const center = { x: cx, z: cz };
  const from = accessPoints(data).reduce(
    (best, a) => (Math.hypot(a.x - cx, a.z - cz) < Math.hypot(best.x - cx, best.z - cz) ? a : best),
    entryPoint(data),
  );
  const rules = data.areas[area];
  const materialOf = (id: string | undefined): number => AREAS.findIndex((a) => a.id === id);
  return {
    data,
    material: Math.max(0, materialOf(rules?.id)),
    second: rules?.second ? materialOf(rules.second) : null,
    rng,
    bigUsed,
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
    setTarget(ctx.data, big, p, pickBig(ctx, big), ctx.rng);
  }
  for (const [i, pile] of group.pile.entries()) {
    const p = placeHeavy(ctx, 'pile');
    ctx.heavy.push(p);
    // O monte misto entra uma vez por área, a partir da terceira.
    const mixed = i === 0 && !ctx.data.gate && area >= PLACEMENT.mixedFromArea;
    const piles = ctx.data.id === 'market' ? MARKET_PILE_MODELS : PILE_MODELS;
    const model = mixed ? 'mixed' : pickModel(piles, ctx, pile);
    setTarget(ctx.data, pile, p, model, ctx.rng);
  }
}

/** Sujeira: as primeiras em pé nos enfeites, as outras no chão. */
function placeDirt(ctx: Context, group: AreaTargets, spots: readonly Spot[]): void {
  const upright = usableSpots(ctx.data, spots, 'dirt');
  for (const [i, dirt] of group.dirt.entries()) {
    const spot = upright[i];
    const p = spot ?? placeLight(ctx, 'dirt');
    ctx.placed.push(p);
    const model = pickModel(DIRT_MODELS, ctx, dirt);
    const extra = spot ? { y: spot.y, rotationY: spot.rotationY ?? 0, upright: true } : {};
    setTarget(ctx.data, dirt, p, model, ctx.rng, extra);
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
  const onSpots = usableSpots(ctx.data, spots, 'loose');
  const withSpot = onSpots.length > 0 ? Math.floor(group.loose.length * PLACEMENT.spotShare) : 0;
  const pathCount = !ctx.data.gate && area === START_PATH.area ? START_PATH.count : 0;
  const looses = ctx.data.id === 'market' ? MARKET_LOOSE_MODELS : LOOSE_MODELS;
  for (const [i, target] of group.loose.entries()) {
    if (i < pathCount) {
      const p = startPathPoint(i, ctx.rng);
      ctx.placed.push(p);
      setTarget(ctx.data, target, p, pickModel(looses, ctx, target), ctx.rng);
      continue;
    }
    const spot = i < withSpot ? pick(onSpots, ctx.rng) : null;
    // Vários no mesmo lugar ficam espalhados em volta dele.
    const p = spot
      ? { x: spot.x + (ctx.rng() - 0.5) * 0.8, z: spot.z + (ctx.rng() - 0.5) * 0.8 }
      : placeLight(ctx, 'loose');
    ctx.placed.push(p);
    const model = pickModel(looses, ctx, target);
    setTarget(ctx.data, target, p, model, ctx.rng, spot ? { y: spot.y } : {});
  }
}

type AreaTargets = Record<TargetKind, Target[]>;

function groupByKind(targets: readonly Target[], area: number): AreaTargets {
  const group: AreaTargets = { loose: [], pile: [], big: [], dirt: [], drain: [] };
  for (const target of targets) if (target.area === area) group[target.kind].push(target);
  return group;
}

function placeArea(
  data: RegionData,
  targets: readonly Target[],
  area: number,
  spots: readonly Spot[],
  rng: () => number,
  bigUsed: Map<ModelName, number>,
): void {
  const ctx = createContext(data, area, rng, bigUsed);
  const group = groupByKind(targets, area);
  for (const drain of group.drain) {
    setTarget(data, drain, ctx.center, DRAIN_MODEL, rng, { rotationY: 0 });
  }
  placeHeavies(ctx, group, area);
  placeDirt(ctx, group, spots);
  placeLoose(ctx, group, area, spots);
}

/** Espalha todos os alvos da região. A mesma semente dá sempre a mesma região. */
export function placeTargets(data: RegionData, targets: Target[], seed: number): void {
  const rng = createRng(seed);
  const spots = findSpots(data);
  const bigUsed = new Map<ModelName, number>();
  for (const area of data.areas.keys()) {
    placeArea(data, targets, area, spots[area] ?? [], rng, bigUsed);
  }
  addDormantCans(targets);
}
