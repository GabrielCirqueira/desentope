import { FINALE, FINALE_VIEW } from '../config/finale';
import { LAYERS } from '../config/layers';
import { REGION_IDS } from '../config/regions';
import type { GameEvent } from './events';
import { regionData } from './region-data';
import { areasDone } from './regions';
import type { GameState } from './state';

export type FinaleStage = 'none' | 'plug' | 'draining' | 'done';

export interface Finale {
  stage: FinaleStage;
  /** No tampão, o quanto já foi puxado; escoando, há quanto tempo. */
  seconds: number;
}

/** A última camada saiu. Só a partida completa tem a cena. */
export function startFinale(state: GameState): void {
  if (state.layerCount === LAYERS.length) state.finale = { stage: 'plug', seconds: 0 };
  else state.finale = { stage: 'done', seconds: 0 };
}

function finish(state: GameState, events: GameEvent[]): void {
  // O bueiro da praça é o primeiro final, não o último: o jogo só encerra com as três regiões limpas.
  state.finale = { stage: 'done', seconds: 0 };
  events.push({ type: 'finaleEnded' });
  // Se o bueiro foi o que faltava (as outras regiões já limpas), a cidade fecha aqui.
  settleCity(state, events);
}

/** Cada região com todas as áreas prontas (a da praça conta pelo bueiro aberto). */
function regionsClean(state: GameState): boolean {
  if (state.finale.stage !== 'done') return false;
  return REGION_IDS.every((id) => areasDone(state, id) >= regionData(id).areas.length);
}

/** Tudo consertado, aberto e plantado em todas as regiões: o "Cidade 100%". */
function cityPerfect(state: GameState): boolean {
  return REGION_IDS.every((id) => {
    const revival = id === state.region ? state.revival : state.regionSlots[id]?.revival;
    return revival?.repaired.every(Boolean) === true;
  });
}

/** As três limpas: encerra o jogo uma vez e conta se foi a cidade perfeita. */
export function settleCity(state: GameState, events: GameEvent[]): void {
  if (state.finished || !regionsClean(state)) return;
  state.finished = true;
  state.cityPerfect = cityPerfect(state);
  events.push({ type: 'cityCleaned', perfect: state.cityPerfect });
}

/** O tampão fica no bueiro do meio; só se solta de perto dele. */
export function isNearPlug({ player }: GameState): boolean {
  const { x, z } = FINALE_VIEW.center;
  return Math.hypot(player.x - x, player.z - z) <= FINALE.plugReachMeters;
}

export function updateFinale(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const { finale } = state;
  if (finale.stage === 'plug') {
    const change = held ? dtSeconds : -dtSeconds * FINALE.releaseRate;
    finale.seconds = Math.max(0, finale.seconds + change);
    if (finale.seconds < FINALE.holdSeconds) return;
    state.finale = { stage: 'draining', seconds: 0 };
    events.push({ type: 'plugPulled' });
  } else if (finale.stage === 'draining') {
    finale.seconds += dtSeconds;
    if (finale.seconds >= FINALE.drainSeconds) finish(state, events);
  }
}

export function canSkipFinale({ finale }: GameState): boolean {
  return finale.stage === 'draining' && finale.seconds >= FINALE.skipAfterSeconds;
}

export function skipFinale(state: GameState, events: GameEvent[]): void {
  if (canSkipFinale(state)) finish(state, events);
}
