import { AREA_TOTALS } from '../config/areas';
import { LAYERS } from '../config/layers';
import { TARGET_RULES } from '../config/targets';
import { TIMING } from '../config/timing';
import { MILESTONES } from '../config/tool-milestones';
import { GESTURES, HANDS, UPPER_USES } from '../config/tools';
import { areasToUnlock } from './area-lock';
import { applyBigDamage, bigTotal } from './big-objects';
import { applyDrain } from './drains';
import type { GameEvent } from './events';
import { comboStep, gesturePower, shovelFactor, upperMarks } from './gestures';
import { useHands } from './hands';
import { updateHook, yanked } from './hook';
import { atLevel, levelOf } from './milestones';
import { pickUp } from './pick-up';
import { collectRareInReach, getVisibleRares } from './rares';
import { dataOf } from './region-data';
import { finaleBusy, type GameState } from './state';
import { getStatsOf } from './stats';
import { isSwingTool, resetSwing, updateSwing } from './swing';
import { applyDamage, type Power, type Target } from './targets';
import { canBeWashed, neededTool, toolTakes } from './tool-rules';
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
  const { strength, capacity, reachMeters } = getStatsOf(state);
  return gesturePower(state, { strength, capacity, reachMeters });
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
    const amount = power.strength * getStatsOf(state).pullsPerSecond * dtSeconds;
    applyWash(state, target.index, power, events, amount);
  } else if (target.kind === 'pile') applyDamage(state, target.index, power, events);
  else pickUp(state, target.index, power, events);
  if (events.length === from) return;
  bridge(state, from, events, TARGET_RULES[target.kind].usesBackpack);
  followFocus(state, target.area, target.damage);
}

/** Uma puxada. `least` é a força mínima dela, seja qual for a da pessoa. */
function useOnce(
  state: GameState,
  target: Target | undefined,
  events: GameEvent[],
  factor = 1,
  least = 0,
): void {
  const power = powerOf(state);
  power.strength = Math.max(power.strength * factor, least);
  const from = events.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (collectRareInReach(state, events)) {
    bridge(state, from, events, false);
    return;
  }
  // Ferramenta errada não tira nada: o jogo avisa, e a mira ensina qual pegar.
  if (target && !toolTakes(state.tools.held, target)) {
    events.push({ type: 'wrongTool', need: neededTool(target, state.tools) });
    return;
  }
  if (target && areasToUnlock(state, target) > 0) {
    events.push({ type: 'targetLocked', target: target.index });
    return;
  }
  if (target) useTarget(state, target, power, events);
  if (target) splashNeighbors(state, target, power, events);
  const raking = state.tools.held === 'rake';
  const toBackpack = !raking && (!target || TARGET_RULES[target.kind].usesBackpack);
  bridge(state, from, events, toBackpack);
  followFocus(state, target?.area ?? state.layerIndex, target?.damage ?? 0);
}

/** Marreta nos marcos 15 e 20: a batida abala os montes e objetos grandes por perto. */
function splashNeighbors(state: GameState, hit: Target, power: Power, events: GameEvent[]): void {
  const marks = state.tools.held === 'sledgehammer' ? upperMarks(state) : 0;
  if (marks === 0) return;
  const radius = UPPER_USES.sledgeSplashMeters * marks;
  const share = { ...power, strength: power.strength * UPPER_USES.sledgeSplashShare };
  for (const other of state.targets) {
    if (other === hit || other.piecesLeft === 0) continue;
    if (other.kind !== 'pile' && other.kind !== 'big') continue;
    if (Math.hypot(other.x - hit.x, other.z - hit.z) > radius) continue;
    if (areasToUnlock(state, other) > 0) continue;
    useTarget(state, other, share, events);
  }
}

/** Nível 10: a pá cheia derruba no mínimo esta parte do monte. */
function shovelLeast(state: GameState, target: Target | undefined): number {
  const area = dataOf(state).areas[target?.area ?? -1];
  if (target?.kind !== 'pile' || !area) return 0;
  const share = atLevel(MILESTONES.shovel.pileShare, levelOf(state, 'shovel'));
  return Math.ceil(target.pieces * share) * area.resistance * TARGET_RULES.pile.resistanceFactor;
}

function throwShovel(
  state: GameState,
  target: Target | undefined,
  full: boolean,
  events: GameEvent[],
): void {
  const charge = state.gesture.shovelCharge;
  const factor = full ? GESTURES.shovel.autoFactor : shovelFactor(charge, levelOf(state, 'shovel'));
  const quality = full ? 'auto' : factor === GESTURES.shovel.goodFactor ? 'good' : 'miss';
  const before = target?.piecesLeft ?? 0;
  useOnce(state, target, events, factor, quality === 'good' ? shovelLeast(state, target) : 0);
  // Ferramenta errada ou área presa: a pá bate seco e não joga torrão.
  if (target && (!toolTakes('shovel', target) || areasToUnlock(state, target) > 0)) return;
  const pieces = before - (target?.piecesLeft ?? 0);
  events.push({ type: 'shovelThrown', quality, charge, pieces });
}

/** Pá: segurar enche; soltar joga. Encheu e continua segurando, joga sozinha com o valor normal. */
function updateShovel(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  const gesture = state.gesture;
  const target = state.targets[state.aimTarget];
  const ready = held && target !== undefined && !finaleBusy(state);
  if (ready)
    gesture.shovelCharge = Math.min(1, gesture.shovelCharge + dt / GESTURES.shovel.chargeSeconds);
  const full = gesture.shovelCharge >= 1;
  if (ready && !full) return;
  if (gesture.shovelCharge > 0) {
    throwShovel(state, target, full, events);
  }
  gesture.shovelCharge = 0;
}

/** Machado e marreta: o golpe sobe, desce e só tira quando encosta. */
function updateSwingUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  const { held: tool } = state.tools;
  const pulls = updateSwing(state, held && !finaleBusy(state), dt);
  if (pulls === 0 || !isSwingTool(tool)) return;
  const target = state.targets[state.aimTarget];
  const before = target?.piecesLeft ?? 0;
  useOnce(state, target, events, pulls);
  if (!target || !toolTakes(tool, target)) return;
  const pieces = before - target.piecesLeft;
  events.push({ type: 'swingStruck', tool, target: target.index, pieces });
}

/** Quantas puxadas por segundo: o pegador é mais rápido que a Velocidade. */
const pullRate = (state: GameState): number =>
  state.tools.held === 'grabber'
    ? Math.max(GESTURES.grabber.pullsPerSecond, getStatsOf(state).pullsPerSecond)
    : getStatsOf(state).pullsPerSecond;

/** O gancho só puxa depois de prender; as outras ferramentas puxam direto. */
function isConnected(state: GameState, held: boolean, dt: number, events: GameEvent[]): boolean {
  const stuck = updateHook(state, held && !finaleBusy(state), dt, events);
  return stuck || state.tools.held !== 'hook';
}

/** Pá, machado e marreta têm o próprio tempo. Devolve verdadeiro se é uma delas na mão. */
function useWithOwnTiming(
  state: GameState,
  held: boolean,
  dt: number,
  events: GameEvent[],
): boolean {
  if (state.tools.held === 'shovel') {
    updateShovel(state, held, dt, events);
    return true;
  }
  state.gesture.shovelCharge = 0;
  if (isSwingTool(state.tools.held)) {
    updateSwingUse(state, held, dt, events);
    return true;
  }
  resetSwing(state.gesture.swing);
  return false;
}

/** O tranco do gancho no objeto grande: solta de uma vez. Verdadeiro se soltou. */
function yank(state: GameState, dt: number, events: GameEvent[]): boolean {
  const target = state.targets[state.hook.target];
  if (!target || !yanked(state, dt)) return false;
  useOnce(state, target, events, 1, bigTotal(dataOf(state), target));
  return true;
}

/** Lavar é com o jato (sim/jet), não com puxadas. */
const isWashing = (state: GameState, target: Target): boolean =>
  state.tools.held === 'hose' && canBeWashed(target);

/** Segurar o botão puxa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function updateUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (useWithOwnTiming(state, held, dt, events)) return;
  if (state.tools.held === 'grabber') comboStep(state, false, dt, events);
  const connected = isConnected(state, held, dt, events);
  if (yank(state, dt, events)) return;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const target = state.targets[state.aimTarget];
  const rare = getVisibleRares(state).length > 0;
  if (finaleBusy(state)) return;
  // Mãos vazias sem alvo de puxar: catam o solto mais perto, 4 por segundo.
  if (!target && !rare && state.tools.held === 'hands') {
    if (useHands(state, dt, events)) state.pullCooldownSeconds = 1 / HANDS.pullsPerSecond;
    return;
  }
  if (!rare && (!target || !connected || isWashing(state, target))) return;
  const before = events.length;
  useOnce(state, target, events);
  if (state.tools.held === 'grabber' && events.length > before) comboStep(state, true, 0, events);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / pullRate(state) + carry;
}
