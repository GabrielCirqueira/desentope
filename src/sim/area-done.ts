// Quando uma área está pronta: sem alvo, sem raro esperando e com o lodo dela limpo. Ela apaga o
// resto do lodo de uma vez, e a partida pronta solta o final.
import { SLUDGE } from '../config/sludge';
import type { GameEvent } from './events';
import { settleCity, startFinale } from './finale';
import { getVisibleRareItems, pendingRaresIn } from './rares';
import type { GameState } from './state';

export function isAreaReady(state: GameState, area: number): boolean {
  if (state.areas[area]?.targetsLeft !== 0 || pendingRaresIn(state, area) > 0) return false;
  const left = state.sludge.left[area] ?? 0;
  return left <= (state.sludge.total[area] ?? 0) * SLUDGE.autoCleanLeft;
}

export const allAreasDone = (state: GameState): boolean =>
  state.areas.every((area) => area.done) && getVisibleRareItems(state).length === 0;

/** Dá por prontas as áreas que acabaram de ficar, uma vez cada. */
export function settleAreas(state: GameState, events: GameEvent[]): void {
  for (const [index, area] of state.areas.entries()) {
    if (area.done || !isAreaReady(state, index)) continue;
    area.done = true;
    events.push({ type: 'areaCleared', area: index });
    events.push({ type: 'layerCleared', layerIndex: index });
  }
  if (state.region === 'plaza' && state.finale.stage === 'none' && allAreasDone(state))
    startFinale(state);
  settleCity(state, events);
}
