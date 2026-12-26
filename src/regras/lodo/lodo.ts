// Regras do lodo: passar a ferramenta apaga a grade; o que está embaixo de monte, objeto grande e
// mancha fica protegido até aquilo sair.
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { SLUDGE } from '#configuracao/lodo/lodo';
import type { Target } from '#regras/lixo/alvos/alvos';
import { CELL_METERS, cellX, cellZ, getZones, NO_ZONE } from '#regras/lodo/lodo-que-conta';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

export interface Sludge {
  cells: Uint8Array;
  /** Soma do que falta e do que havia, por zona (só o alcançável). */
  left: number[];
  total: number[];
  /** Alvo que cobre a casa, mais um; zero: nenhum. */
  cover: Int16Array;
  /** Sobe a cada mudança: o desenho só reenvia a imagem quando muda. */
  version: number;
  /** A zona de cada casa e quanto custa limpar cada zona: vêm dos dados da região. */
  zones: Int8Array;
  thickness: readonly number[];
}

const COVERING: readonly Target['kind'][] = ['pile', 'big', 'dirt'];

/** As casas (índices i e j) do retângulo em volta de um trecho, já dentro da grade. */
function bounds(minX: number, maxX: number, minZ: number, maxZ: number) {
  const last = SLUDGE.gridSize - 1;
  const toI = (x: number) => Math.floor((x - SLUDGE.originX) / CELL_METERS);
  const toJ = (z: number) => Math.floor((z - SLUDGE.originZ) / CELL_METERS);
  const clamp = (value: number) => Math.max(0, Math.min(last, value));
  return [clamp(toI(minX)), clamp(toI(maxX)), clamp(toJ(minZ)), clamp(toJ(maxZ))] as const;
}

function coverCells(targets: readonly Target[]): Int16Array {
  const cover = new Int16Array(SLUDGE.gridSize * SLUDGE.gridSize);
  for (const target of targets) {
    if (!COVERING.includes(target.kind) || target.upright) continue;
    const radius = TARGET_RADIUS_METERS[target.kind];
    const [i0, i1, j0, j1] = bounds(
      target.x - radius,
      target.x + radius,
      target.z - radius,
      target.z + radius,
    );
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (Math.hypot(cellX(i) - target.x, cellZ(j) - target.z) > radius) continue;
        cover[j * SLUDGE.gridSize + i] = target.index + 1;
      }
    }
  }
  return cover;
}

/** Refaz as somas depois de a grade ser escrita de uma vez. */
export function recount(sludge: Sludge): void {
  const { zones } = sludge;
  sludge.left.fill(0);
  sludge.total.fill(0);
  for (let k = 0; k < sludge.cells.length; k++) {
    const zone = zones[k] ?? NO_ZONE;
    if (zone === NO_ZONE) continue;
    sludge.total[zone] = (sludge.total[zone] ?? 0) + SLUDGE.full;
    sludge.left[zone] = (sludge.left[zone] ?? 0) + (sludge.cells[k] ?? 0);
  }
}

export function createSludge(data: RegionData, targets: readonly Target[]): Sludge {
  const sludge: Sludge = {
    cells: new Uint8Array(SLUDGE.gridSize * SLUDGE.gridSize).fill(SLUDGE.full),
    left: new Array<number>(data.sludgeZones).fill(0),
    total: new Array<number>(data.sludgeZones).fill(0),
    cover: coverCells(targets),
    version: 1,
    zones: getZones(data),
    thickness: data.sludgeThickness,
  };
  recount(sludge);
  return sludge;
}

/** A grossura do lodo num ponto da praça; o desenho usa para a ferramenta pesar. */
export function getThicknessAt(sludge: Sludge, x: number, z: number): number {
  const [i, , j] = bounds(x, x, z, z);
  const zone = sludge.zones[j * SLUDGE.gridSize + i] ?? NO_ZONE;
  return sludge.thickness[zone === NO_ZONE ? sludge.left.length - 1 : zone] ?? 1;
}

/** Há lodo debaixo deste ponto? */
export function hasSludgeAt(sludge: Sludge, x: number, z: number): boolean {
  const column = Math.floor((x - SLUDGE.originX) / CELL_METERS);
  const row = Math.floor((z - SLUDGE.originZ) / CELL_METERS);
  const size = SLUDGE.gridSize;
  if (column < 0 || column >= size || row < 0 || row >= size) return false;
  return (sludge.cells[row * size + column] ?? 0) > 0;
}

/** De 0 a 1: quanto do lodo alcançável já saiu. */
export function getSludgeCleared(sludge: Sludge): number {
  let left = 0;
  let total = 0;
  for (let zone = 0; zone < sludge.left.length; zone++) {
    left += sludge.left[zone] ?? 0;
    total += sludge.total[zone] ?? 0;
  }
  return total === 0 ? 1 : 1 - left / total;
}

function isCovered(sludge: Sludge, targets: readonly Target[], k: number): boolean {
  const owner = (sludge.cover[k] ?? 0) - 1;
  return owner >= 0 && (targets[owner]?.piecesLeft ?? 0) > 0;
}

function setCell(sludge: Sludge, k: number, value: number): number {
  const before = sludge.cells[k] ?? 0;
  sludge.cells[k] = value;
  const zone = sludge.zones[k] ?? NO_ZONE;
  if (zone === NO_ZONE) return 0;
  sludge.left[zone] = (sludge.left[zone] ?? 0) - (before - value);
  return before - value;
}

/** Lava tudo o que há num círculo (a caixa-d'água derramando): as casas dentro dele ficam limpas. */
export function clearCircle(sludge: Sludge, x: number, z: number, radiusMeters: number): void {
  const [i0, i1, j0, j1] = bounds(
    x - radiusMeters,
    x + radiusMeters,
    z - radiusMeters,
    z + radiusMeters,
  );
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      if (Math.hypot(cellX(i) - x, cellZ(j) - z) > radiusMeters) continue;
      const k = j * SLUDGE.gridSize + i;
      if ((sludge.cells[k] ?? 0) > 0) setCell(sludge, k, 0);
    }
  }
  sludge.version += 1;
}

/** A área acabou: o resto do lodo dela sai de uma vez. */
export function clearZone(sludge: Sludge, zone: number): void {
  const { zones } = sludge;
  for (let k = 0; k < sludge.cells.length; k++) {
    if (zones[k] === zone) setCell(sludge, k, 0);
  }
  sludge.version += 1;
}

/** Limpa uma parte (0 a 1) das casas de uma zona, em faixas. Usado para pular no desenvolvimento. */
export function wipeShare(sludge: Sludge, zone: number, share: number): void {
  const { zones } = sludge;
  const limit = (sludge.total[zone] ?? 0) / SLUDGE.full;
  let done = 0;
  for (let k = 0; k < sludge.cells.length && done < limit * share; k++) {
    if (zones[k] !== zone) continue;
    setCell(sludge, k, 0);
    done += 1;
  }
  sludge.version += 1;
}

/** Quanto de lodo ainda pode faltar na zona para ela se terminar sozinha. */
export const autoCleanAt = (sludge: Sludge, zone: number): number =>
  (sludge.total[zone] ?? 0) * (SLUDGE.autoCleanLeft[zone] ?? 0);

/** A zona quase limpa termina sozinha, inclusive os cantos que ninguém alcança por ali. */
function finishZones(sludge: Sludge, targets: readonly Target[]): number {
  let removed = 0;
  const { zones } = sludge;
  for (let zone = 0; zone < sludge.left.length; zone++) {
    const left = sludge.left[zone] ?? 0;
    if (left === 0 || left > autoCleanAt(sludge, zone)) continue;
    for (let k = 0; k < sludge.cells.length; k++) {
      if (zones[k] === zone && !isCovered(sludge, targets, k)) removed += setCell(sludge, k, 0);
    }
  }
  return removed;
}

export interface Stroke {
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  widthMeters: number;
  strength: number;
  dtSeconds: number;
}

/** Quanto uma casa perde neste traço, para a zona dela. */
function removal(sludge: Sludge, stroke: Stroke, zone: number, passes: number): number {
  const thickness = sludge.thickness[zone === NO_ZONE ? sludge.left.length - 1 : zone] ?? 1;
  const power = Math.max(SLUDGE.minPassFraction, Math.min(1, stroke.strength / thickness));
  return SLUDGE.full * power * passes;
}

/** Distância do ponto ao trecho por onde o meio da ferramenta passou. */
function distance(stroke: Stroke, x: number, z: number): number {
  const dx = stroke.toX - stroke.fromX;
  const dz = stroke.toZ - stroke.fromZ;
  const length = dx * dx + dz * dz;
  const along = length === 0 ? 0 : ((x - stroke.fromX) * dx + (z - stroke.fromZ) * dz) / length;
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(x - stroke.fromX - dx * t, z - stroke.fromZ - dz * t);
}

/** O traço numa casa. Devolve quanto saiu, ou null se a casa não mudou. */
function eraseCell(
  sludge: Sludge,
  targets: readonly Target[],
  stroke: Stroke,
  [i, j]: readonly [number, number],
  passes: number,
): number | null {
  const k = j * SLUDGE.gridSize + i;
  const value = sludge.cells[k] ?? 0;
  if (value === 0) return null;
  const inside = stroke.widthMeters / 2 - distance(stroke, cellX(i), cellZ(j));
  const soft = inside / SLUDGE.edgeMeters + 0.5;
  if (soft <= 0 || isCovered(sludge, targets, k)) return null;
  const amount = removal(sludge, stroke, sludge.zones[k] ?? NO_ZONE, passes) * Math.min(1, soft);
  // Menos de um ponto por passo não pode virar nada: a fração vira chance, por uma conta que se
  // repete igual (a casa e a vez), e não por sorteio.
  const turn = (k * 0.618_034 + sludge.version * 0.754_877_7) % 1;
  const next = Math.max(0, Math.floor(value - amount + turn));
  return setCell(sludge, k, next < SLUDGE.snapToCleanBelow ? 0 : next);
}

/**
 * Apaga em linha, do ponto anterior ao atual, para não ficar buraco em movimento rápido.
 * Devolve quanto saiu do que conta (em unidades da grade).
 */
export function wipe(sludge: Sludge, targets: readonly Target[], stroke: Stroke): number {
  const half = stroke.widthMeters / 2;
  const moved = Math.hypot(stroke.toX - stroke.fromX, stroke.toZ - stroke.fromZ);
  const passes = Math.max(
    moved / SLUDGE.headDepthMeters,
    stroke.dtSeconds * SLUDGE.stillPassesPerSecond,
  );
  const [i0, i1, j0, j1] = bounds(
    Math.min(stroke.fromX, stroke.toX) - half,
    Math.max(stroke.fromX, stroke.toX) + half,
    Math.min(stroke.fromZ, stroke.toZ) - half,
    Math.max(stroke.fromZ, stroke.toZ) + half,
  );
  let removed = 0;
  let changed = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const out = eraseCell(sludge, targets, stroke, [i, j], passes);
      if (out === null) continue;
      removed += out;
      changed = true;
    }
  }
  if (!changed) return 0;
  sludge.version += 1;
  return removed + finishZones(sludge, targets);
}
