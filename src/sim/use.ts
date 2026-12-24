import { AREA_TOTALS } from '../config/areas';
import { LAYERS } from '../config/layers';
import { PICK_UP } from '../config/loose';
import { TARGET_RULES } from '../config/targets';
import { TIMING } from '../config/timing';
import { applyBigDamage } from './big-objects';
import { applyDrain } from './drains';
import type { GameEvent } from './events';
import { startFinale } from './finale';
import { pickUp } from './pick-up';
import { collectRareInReach, getVisibleRares } from './rares';
import type { GameState } from './state';
import { getStats } from './stats';
import { hasSuction, SUCTION_SECONDS, suck } from './suction';
import { applyDamage, type Power, type Target } from './targets';
import { applyWash } from './washing';

const takenByArea: number[] = [];

/**
 * Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o
 * antigo da área correspondente (a área é a camada de mesmo número). Quem lê o evento antigo
 * (som, conquistas, tela de área limpa, dicas) segue funcionando. Um punhado catado de uma vez
 * vira um evento só por área, para a tela não tremer uma vez por peça.
 * TODO(tópicos 55, 58 e 59): cada um passa a ouvir os eventos novos, e a ponte sai.
 */
function bridge(state: GameState, from: number, events: GameEvent[], toBackpack: boolean): void {
  const end = events.length;
  let hit = -1;
  takenByArea.length = 0;
  for (let i = from; i < end; i++) {
    const event = events[i];
    if (event?.type === 'pieceTaken') {
      takenByArea[event.area] = (takenByArea[event.area] ?? 0) + event.count;
    }
    if (event?.type === 'targetHit') hit = state.targets[event.target]?.area ?? -1;
    if (event?.type === 'areaCleared')
      events.push({ type: 'layerCleared', layerIndex: event.area });
  }
  let took = false;
  for (const [area, count] of takenByArea.entries()) {
    if (!count) continue;
    took = true;
    events.push({ type: 'pieceRemoved', layerIndex: area, count, toBackpack });
  }
  if (!took && hit >= 0) events.push({ type: 'pieceHit', layerIndex: hit });
}

/**
 * Os campos antigos seguem a área em que a pessoa mexeu por último. `piecesLeft` guarda a mesma
 * fração que falta da área, nas peças da camada de mesmo número, para a barra, os raros e a
 * música seguirem coerentes até os tópicos que os refazem.
 */
export function followFocus(state: GameState, area: number, damage: number): void {
  const left = state.areas[area]?.piecesLeft ?? 0;
  const layerPieces = LAYERS[area]?.pieces ?? 0;
  state.layerIndex = area;
  state.piecesLeft = left === 0 ? 0 : Math.ceil((left / (AREA_TOTALS[area] ?? 1)) * layerPieces);
  state.damage = damage;
}

const allCleared = (state: GameState): boolean =>
  state.areas.every((area) => area.targetsLeft === 0) && getVisibleRares(state).length === 0;

/** Catar é rápido e não segue a melhoria de Velocidade; o resto segue. */
const usesPerSecond = (target: Target | undefined, pullsPerSecond: number): number =>
  target?.kind === 'loose' ? PICK_UP.clicksPerSecond : pullsPerSecond;

/** Cada tipo de alvo tem a sua regra de uso. */
function useTarget(state: GameState, target: Target, power: Power, events: GameEvent[]): void {
  const { index } = target;
  if (target.kind === 'loose') pickUp(state, index, power, events);
  else if (target.kind === 'big') applyBigDamage(state, index, power, events);
  else if (target.kind === 'dirt') applyWash(state, index, power, events);
  else if (target.kind === 'drain') applyDrain(state, index, power, events);
  else applyDamage(state, index, power, events);
}

/** Usa um alvo uma vez, como o botão faria: o deslize cata os soltos por onde passa. */
export function useTargetOnce(state: GameState, target: Target, events: GameEvent[]): void {
  useOnce(state, target, false, events);
}

/** O que o botão faz agora: sugar (sem mirar), usar o alvo mirado, ou nada. */
function useOnce(
  state: GameState,
  target: Target | undefined,
  sucking: boolean,
  events: GameEvent[],
) {
  const { strength, capacity, priceMultiplier, reachMeters } = getStats(state.levels);
  const power = { strength, capacity, priceMultiplier, reachMeters };
  const from = events.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (collectRareInReach(state, events)) {
    bridge(state, from, events, false);
    return;
  }
  if (sucking) suck(state, power, events);
  else if (target) useTarget(state, target, power, events);
  bridge(state, from, events, target ? TARGET_RULES[target.kind].usesBackpack : true);
  followFocus(state, target?.area ?? state.layerIndex, target?.damage ?? 0);
}

/** Segurar o botão usa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function updateUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const target = state.targets[state.aimTarget];
  // Com a sucção, sem alvo (ou com um solto) o botão recolhe tudo no raio.
  const sucking = hasSuction(state) && (!target || target.kind === 'loose');
  const rare = getVisibleRares(state).length > 0;
  if ((!target && !sucking && !rare) || state.finale.stage !== 'none') return;
  useOnce(state, target, sucking, events);
  // Tudo limpo: abre o bueiro do meio. O final em si é refeito no tópico 58.
  if (allCleared(state)) startFinale(state);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  const { pullsPerSecond } = getStats(state.levels);
  const interval = sucking ? SUCTION_SECONDS : 1 / usesPerSecond(target, pullsPerSecond);
  state.pullCooldownSeconds = interval + carry;
}
