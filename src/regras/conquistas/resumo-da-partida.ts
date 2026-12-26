import { UPGRADE_IDS } from '#configuracao/comercio/melhorias';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { ACTIVITY_IDS, type ActivityId } from '#configuracao/lixo/tipos-de-alvo';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { areaAtPoint } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface RunStats {
  /** Viagens à coleta que venderam alguma coisa. */
  sales: number;
  /** Tempo jogado quando cada área acabou. */
  layerEndSeconds: number[];
  /** Metros andados pela pessoa. */
  walkedMeters: number;
  /** Segundos que a pessoa passou dentro de cada área. */
  areaSeconds: number[];
  /** Segundos usando cada tipo de alvo, e varrendo. */
  activitySeconds: Record<ActivityId, number>;
}

export function createRunStats(): RunStats {
  return {
    sales: 0,
    layerEndSeconds: [],
    walkedMeters: 0,
    areaSeconds: AREAS.map(() => 0),
    activitySeconds: Object.fromEntries(ACTIVITY_IDS.map((id) => [id, 0])) as Record<
      ActivityId,
      number
    >,
  };
}

export function recordRun(state: GameState, events: readonly GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'sold') state.stats.sales += 1;
    if (event.type === 'layerCleared') state.stats.layerEndSeconds.push(state.playSeconds);
  }
}

/** Anda e fica: soma os metros e o tempo na área em que a pessoa está. */
export function recordMovement(state: GameState, dtSeconds: number): void {
  if (state.finished) return;
  const { player, previousPlayer, stats } = state;
  stats.walkedMeters += Math.hypot(player.x - previousPlayer.x, player.z - previousPlayer.z);
  const area = areaAtPoint(dataOf(state), player.x, player.z);
  if (area >= 0) stats.areaSeconds[area] = (stats.areaSeconds[area] ?? 0) + dtSeconds;
}

/** O que a pessoa fazia neste passo: limpar o chão, ou puxar o alvo mirado. */
export function recordActivity(state: GameState, held: boolean, dtSeconds: number): void {
  if (state.finished) return;
  const pulled = state.targets[state.aimTarget]?.kind;
  const kind = state.floorTool.wiping ? 'dirt' : held ? pulled : undefined;
  if (kind) state.stats.activitySeconds[kind] += dtSeconds;
}

export interface RunSummary {
  seconds: number;
  upgrades: number;
  trips: number;
  rares: number;
  /** Montes que não têm mais peça nenhuma. */
  piles: number;
  walkedMeters: number;
  /** A área em que a pessoa mais ficou, ou null se nenhuma foi medida. */
  slowest: { layer: (typeof AREAS)[number]['id']; seconds: number } | null;
  /** O que mais fez, ou null se não usou nada. */
  favorite: ActivityId | null;
}

function getSlowest(seconds: readonly number[]): RunSummary['slowest'] {
  let slowest: RunSummary['slowest'] = null;
  for (const [index, spent] of seconds.entries()) {
    const layer = AREAS[index]?.id;
    if (layer && spent > (slowest?.seconds ?? 0)) slowest = { layer, seconds: spent };
  }
  return slowest;
}

function getFavorite(seconds: RunStats['activitySeconds']): ActivityId | null {
  let favorite: ActivityId | null = null;
  let most = 0;
  for (const id of ACTIVITY_IDS) {
    if (seconds[id] > most) [favorite, most] = [id, seconds[id]];
  }
  return favorite;
}

export function getRunSummary(state: GameState): RunSummary {
  return {
    seconds: state.playSeconds,
    upgrades: UPGRADE_IDS.reduce((total, id) => total + state.levels[id], 0),
    trips: state.stats.sales,
    rares: state.raresFound.length,
    piles: state.targets.filter((t) => t.kind === 'pile' && t.piecesLeft === 0).length,
    walkedMeters: state.stats.walkedMeters,
    slowest: getSlowest(state.stats.areaSeconds),
    favorite: getFavorite(state.stats.activitySeconds),
  };
}

export interface CitySummary {
  seconds: number;
  /** Metros quadrados de lodo que saíram. */
  sludgeSquareMeters: number;
  pieces: number;
  requests: number;
  /** Moedas antigas achadas na feira e no parque. */
  coins: number;
  rares: number;
}

/** O que a pessoa fez nas três regiões: a de agora e as guardadas. */
export function getCitySummary(state: GameState): CitySummary {
  const regions = [state, ...Object.values(state.regionSlots)];
  const cellMeters = SLUDGE.meters / SLUDGE.gridSize;
  let cells = 0;
  let pieces = 0;
  let requests = 0;
  let coins = 0;
  for (const region of regions) {
    const { total, left } = region.sludge;
    for (const [zone, amount] of total.entries())
      cells += (amount - (left[zone] ?? 0)) / SLUDGE.full;
    for (const target of region.targets) pieces += target.pieces - target.piecesLeft;
    requests += region.revival.requestsDone;
    coins += region.revival.coinsFound?.filter(Boolean).length ?? 0;
  }
  return {
    seconds: state.playSeconds,
    sludgeSquareMeters: Math.round(cells * cellMeters * cellMeters),
    pieces,
    requests,
    coins,
    rares: state.raresFound.length,
  };
}
