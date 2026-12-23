import { LAYERS } from '../config/layers';
import { UPGRADE_IDS } from '../config/upgrades';
import type { GameEvent } from './events';
import type { GameState } from './state';

export interface RunStats {
  /** Viagens à coleta que venderam alguma coisa. */
  sales: number;
  /** Tempo jogado quando cada camada acabou. */
  layerEndSeconds: number[];
}

export function recordRun(state: GameState, events: readonly GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'sold') state.stats.sales += 1;
    if (event.type === 'layerCleared') state.stats.layerEndSeconds.push(state.playSeconds);
  }
}

export interface RunSummary {
  seconds: number;
  upgrades: number;
  trips: number;
  rares: number;
  /** A camada que mais demorou, ou null se nenhuma foi medida. */
  slowest: { layer: (typeof LAYERS)[number]['id']; seconds: number } | null;
}

function getSlowest(ends: readonly number[]): RunSummary['slowest'] {
  let slowest: RunSummary['slowest'] = null;
  for (const [index, end] of ends.entries()) {
    const layer = LAYERS[index]?.id;
    const seconds = end - (ends[index - 1] ?? 0);
    if (layer && seconds > (slowest?.seconds ?? 0)) slowest = { layer, seconds };
  }
  return slowest;
}

export function getRunSummary(state: GameState): RunSummary {
  return {
    seconds: state.playSeconds,
    upgrades: UPGRADE_IDS.reduce((total, id) => total + state.levels[id], 0),
    trips: state.stats.sales,
    rares: state.raresFound.length,
    slowest: getSlowest(state.stats.layerEndSeconds),
  };
}
