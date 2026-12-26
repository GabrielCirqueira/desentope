import { partidaDoArquivo } from '#plataforma/partida-salva/arquivo-para-estado';
import { migrate, SAVE_VERSION } from '#plataforma/partida-salva/conversoes';
import { partidaParaArquivo } from '#plataforma/partida-salva/estado-para-arquivo';
import type { PartidaNoArquivo } from '#plataforma/partida-salva/formato';
import type { Snapshot } from '#regras/partida/partida-salva';

/** Limites que vêm dos números do jogo; quem chama é que os conhece. */
export interface SaveLimits {
  /** Peças de cada alvo no começo, na ordem do sorteio. */
  targetPieces: readonly number[];
  maxLevels: Readonly<Record<string, number>>;
  backpackLayers: number;
  areaCount: number;
  rareIds: readonly string[];
  activityIds: readonly string[];
  mapVersion: number;
  /** As regiões do jogo, com a praça primeiro. */
  regionIds: readonly string[];
}

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isCount = (value: unknown, max = Number.MAX_SAFE_INTEGER): value is number =>
  isNumber(value) && Number.isInteger(value) && value >= 0 && value <= max;

function hasValidTargets({ targets, moved }: Fields, limits: SaveLimits): boolean {
  if (!Array.isArray(targets) || !Array.isArray(moved)) return false;
  if (targets.length !== limits.targetPieces.length) return false;
  const targetsOk = targets.every(
    (entry, index) =>
      Array.isArray(entry) &&
      (entry.length === 2 || (entry.length === 3 && isNumber(entry[2]))) &&
      isCount(entry[0], limits.targetPieces[index]) &&
      isNumber(entry[1]) &&
      entry[1] >= 0,
  );
  const movedOk = moved.every(
    (entry) =>
      Array.isArray(entry) &&
      entry.length === 4 &&
      isCount(entry[0], limits.targetPieces.length - 1) &&
      entry.slice(1).every(isNumber),
  );
  return targetsOk && movedOk;
}

/** As folhas no rastelo: ausente (partida antiga) vale. */
function hasValidRakeLoad({ rakeLoad }: Fields): boolean {
  if (rakeLoad === undefined) return true;
  if (!isObject(rakeLoad) || !Array.isArray(rakeLoad.pieces)) return false;
  return rakeLoad.pieces.every((count) => isCount(count));
}

/** O carrinho da feira: ausente (partida antiga) vale. */
function hasValidCart({ cart }: Fields, limits: SaveLimits): boolean {
  if (cart === undefined) return true;
  if (!isObject(cart) || !Array.isArray(cart.load)) return false;
  return (
    [cart.x, cart.z, cart.yaw].every(isNumber) &&
    cart.load.length === limits.backpackLayers &&
    cart.load.every((count) => isCount(count))
  );
}

function hasValidInventory(data: Fields, limits: SaveLimits): boolean {
  const { levels, backpack } = data;
  if (!isObject(levels) || !Array.isArray(backpack)) return false;
  return (
    Object.entries(limits.maxLevels).every(([id, max]) => isCount(levels[id], max)) &&
    backpack.length === limits.backpackLayers &&
    backpack.every((count) => isCount(count)) &&
    hasValidRakeLoad(data) &&
    hasValidCart(data, limits)
  );
}

/** As ferramentas: nível de cada uma e qual está na mão (ou nenhuma). */
function hasValidTools({ tools }: Fields): boolean {
  if (!isObject(tools) || !isObject(tools.levels)) return false;
  const { levels, held } = tools;
  return (
    Object.values(levels).every((value) => isCount(value, MAX_TOOL_LEVEL)) &&
    (held === null || typeof held === 'string')
  );
}

/** Consertos, lojas e chamado: ausente (partida antiga) vale; presente, tem de ter o formato. */
function hasValidRevival({ revival }: Fields): boolean {
  if (revival === undefined) return true;
  if (!isObject(revival)) return false;
  const flags = ['repaired', 'shopOpen', 'shopPaid'];
  return (
    flags.every(
      (key) => Array.isArray(revival[key]) && revival[key].every((v) => typeof v === 'boolean'),
    ) &&
    isObject(revival.request) &&
    isNumber(revival.incomeRate)
  );
}

/** A região atual e as guardadas: ausentes (partida antiga) valem; presentes, têm o formato. */
function hasValidRegions(data: Fields, limits: SaveLimits): boolean {
  const { region, regionProgress, regionsOpen, regions } = data;
  if (
    regionsOpen !== undefined &&
    !(
      Array.isArray(regionsOpen) &&
      regionsOpen.every((id) => limits.regionIds.includes(id as string))
    )
  )
    return false;
  if (region !== undefined && !limits.regionIds.includes(region as string)) return false;
  if (regionProgress !== undefined) {
    if (!isObject(regionProgress)) return false;
    if (!Object.values(regionProgress).every((value) => isCount(value))) return false;
  }
  if (regions === undefined) return true;
  if (!isObject(regions)) return false;
  return Object.entries(regions).every(
    ([id, slot]) =>
      limits.regionIds.includes(id) &&
      isObject(slot) &&
      Array.isArray(slot.areas) &&
      Array.isArray(slot.targets) &&
      typeof slot.sludge === 'string' &&
      hasValidRevival({ revival: slot.revival }),
  );
}

function hasValidRares({ raresFound }: Fields, limits: SaveLimits): boolean {
  if (!Array.isArray(raresFound)) return false;
  return raresFound.every((id) => limits.rareIds.includes(id as string));
}

function hasValidStats({ stats }: Fields, limits: SaveLimits): boolean {
  if (!isObject(stats) || !Array.isArray(stats.layerEndSeconds)) return false;
  const { areaSeconds, activitySeconds } = stats;
  if (!Array.isArray(areaSeconds) || !isObject(activitySeconds)) return false;
  return (
    isCount(stats.sales) &&
    isNumber(stats.walkedMeters) &&
    stats.walkedMeters >= 0 &&
    stats.layerEndSeconds.every(isNumber) &&
    areaSeconds.length === limits.areaCount &&
    areaSeconds.every(isNumber) &&
    limits.activityIds.every((id) => isNumber(activitySeconds[id]))
  );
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
    Object.values(done).every((value) => typeof value === 'boolean')
  );
}

function isSnapshot(data: Fields, limits: SaveLimits): data is Fields & PartidaNoArquivo {
  const { seed, money, playSeconds } = data;
  return (
    isCount(seed) &&
    data.mapVersion === limits.mapVersion &&
    typeof data.sludge === 'string' &&
    isCount(money) &&
    isNumber(playSeconds) &&
    playSeconds >= 0 &&
    (data.watered === undefined || (Array.isArray(data.watered) && data.watered.every(isCount))) &&
    hasValidTargets(data, limits) &&
    hasValidInventory(data, limits) &&
    hasValidTools(data) &&
    hasValidRevival(data) &&
    hasValidRegions(data, limits) &&
    hasValidRares(data, limits) &&
    ['none', 'plug', 'draining', 'done'].includes(data.finaleStage as string) &&
    hasValidStats(data, limits) &&
    hasValidPlayer(data)
  );
}

/** O maior nível de uma ferramenta de gari (o `TOOL_LEVEL_CAPS.park` de `config/tools.ts`). */
const MAX_TOOL_LEVEL = 20;

export function serializeSave(snapshot: Snapshot): string {
  return JSON.stringify({ version: SAVE_VERSION, ...partidaParaArquivo(snapshot) });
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
  return partidaDoArquivo(data);
}
