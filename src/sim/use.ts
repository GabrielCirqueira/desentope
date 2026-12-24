import { AREA_TOTALS } from '../config/areas';
import { LAYERS } from '../config/layers';
import { TARGET_RULES } from '../config/targets';
import { TIMING } from '../config/timing';
import { HANDS } from '../config/tools';
import { applyBigDamage } from './big-objects';
import { applyDrain } from './drains';
import type { GameEvent } from './events';
import { useHands } from './hands';
import { pickUp } from './pick-up';
import { collectRareInReach, getVisibleRares } from './rares';
import type { GameState } from './state';
import { getStats } from './stats';
import { applyDamage, type Power, type Target } from './targets';
import { neededTool, toolTakes } from './tool-rules';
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
  useOnce(state, target, events);
}

const powerOf = (state: GameState): Power => {
  const { strength, capacity, reachMeters } = getStats(state.levels);
  return { strength, capacity, reachMeters };
};

/** A ferramenta de chão passou no alvo: o solto é catado, a mancha gasta o tempo deste passo. */
export function useByTool(
  state: GameState,
  target: Target,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const power = powerOf(state);
  const from = events.length;
  if (target.kind === 'dirt') {
    const amount = power.strength * getStats(state.levels).pullsPerSecond * dtSeconds;
    applyWash(state, target.index, power, events, amount);
  } else if (target.kind === 'pile') applyDamage(state, target.index, power, events);
  else pickUp(state, target.index, power, events);
  if (events.length === from) return;
  bridge(state, from, events, TARGET_RULES[target.kind].usesBackpack);
  followFocus(state, target.area, target.damage);
}

function useOnce(state: GameState, target: Target | undefined, events: GameEvent[]) {
  const power = powerOf(state);
  const from = events.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (collectRareInReach(state, events)) {
    bridge(state, from, events, false);
    return;
  }
  // Ferramenta errada não tira nada: o jogo avisa, e a mira ensina qual pegar.
  if (target && !toolTakes(state.tools.held, target)) {
    events.push({ type: 'wrongTool', need: neededTool(target) });
    return;
  }
  if (target) useTarget(state, target, power, events);
  bridge(state, from, events, target ? TARGET_RULES[target.kind].usesBackpack : true);
  followFocus(state, target?.area ?? state.layerIndex, target?.damage ?? 0);
}

/** Segurar o botão puxa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function updateUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const target = state.targets[state.aimTarget];
  const rare = getVisibleRares(state).length > 0;
  if (state.finale.stage !== 'none') return;
  // Mãos vazias sem alvo de puxar: catam o solto mais perto, 4 por segundo.
  if (!target && !rare && state.tools.held === 'hands') {
    if (useHands(state, dt, events)) state.pullCooldownSeconds = 1 / HANDS.pullsPerSecond;
    return;
  }
  if (!target && !rare) return;
  useOnce(state, target, events);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / getStats(state.levels).pullsPerSecond + carry;
}
