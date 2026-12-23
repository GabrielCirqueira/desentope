import type { Snapshot } from '../sim/snapshot';
import { migrate, SAVE_VERSION } from './migrations';

/** Limites que vêm dos números do jogo; quem chama é que os conhece. */
export interface SaveLimits {
  layerPieces: readonly number[];
  maxLevels: Readonly<Record<string, number>>;
  backpackLayers: number;
  rareIds: readonly string[];
}

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isCount = (value: unknown, max = Number.MAX_SAFE_INTEGER): value is number =>
  isNumber(value) && Number.isInteger(value) && value >= 0 && value <= max;

function hasValidClog(data: Fields, limits: SaveLimits): boolean {
  const { layerIndex, piecesLeft } = data;
  if (!isCount(layerIndex, limits.layerPieces.length - 1)) return false;
  return isCount(piecesLeft, limits.layerPieces[layerIndex]);
}

function hasValidInventory(data: Fields, limits: SaveLimits): boolean {
  const { levels, backpack } = data;
  if (!isObject(levels) || !Array.isArray(backpack)) return false;
  return (
    Object.entries(limits.maxLevels).every(([id, max]) => isCount(levels[id], max)) &&
    backpack.length === limits.backpackLayers &&
    backpack.every((count) => isCount(count))
  );
}

function hasValidRares({ raresFound }: Fields, limits: SaveLimits): boolean {
  if (!Array.isArray(raresFound)) return false;
  return raresFound.every((id) => limits.rareIds.includes(id as string));
}

function hasValidStats({ stats }: Fields): boolean {
  if (!isObject(stats) || !Array.isArray(stats.layerEndSeconds)) return false;
  return isCount(stats.sales) && stats.layerEndSeconds.every(isNumber);
}

/** Os códigos guardados; o que não for texto é ignorado. */
export function parseAchievements(text: string | null): string[] {
  try {
    const raw: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(raw) ? raw.filter((code) => typeof code === 'string') : [];
  } catch (error) {
    console.warn('Conquistas ilegíveis', error);
    return [];
  }
}

/** O melhor tempo fica separado da partida: novo jogo não apaga. */
export function parseBestSeconds(text: string | null): number | null {
  const value = Number(text ?? Number.NaN);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function hasValidPlayer({ player, done }: Fields): boolean {
  if (!isObject(player) || !isObject(done)) return false;
  return (
    ['x', 'y', 'z', 'yaw', 'pitch'].every((key) => isNumber(player[key])) &&
    ['pull', 'sell', 'buy', 'collection'].every((key) => typeof done[key] === 'boolean')
  );
}

function isSnapshot(data: Fields, limits: SaveLimits): boolean {
  const { seed, money, damage, playSeconds } = data;
  return (
    isCount(seed) &&
    isCount(money) &&
    isNumber(damage) &&
    damage >= 0 &&
    isNumber(playSeconds) &&
    playSeconds >= 0 &&
    hasValidClog(data, limits) &&
    hasValidInventory(data, limits) &&
    hasValidRares(data, limits) &&
    ['none', 'plug', 'draining', 'done'].includes(data.finaleStage as string) &&
    hasValidStats(data) &&
    hasValidPlayer(data)
  );
}

export function serializeSave(snapshot: Snapshot): string {
  return JSON.stringify({ version: SAVE_VERSION, ...snapshot });
}

/** O conteúdo é `unknown` até passar campo a campo. Devolve null se não servir. */
export function parseSave(text: string, limits: SaveLimits): Snapshot | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    console.warn('Arquivo de partida ilegível', error);
    return null;
  }
  const data = isObject(raw) ? migrate(raw) : null;
  if (!data || !isSnapshot(data, limits)) return null;
  const { version: _version, ...snapshot } = data;
  return snapshot as unknown as Snapshot;
}
