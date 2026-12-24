import { AREAS } from '../config/areas';
import type { ModelName } from '../config/models';
import {
  TARGET_RULES,
  type TargetKind,
  TOO_WEAK_INTERVAL_SECONDS,
  WEAK_PAY,
} from '../config/targets';
import { addToBackpack, getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import { pendingRaresIn } from './rares';
import type { GameState } from './state';

// Folga para a divisão não perder uma peça por erro de ponto flutuante.
const EPSILON = 1e-9;

export interface Target {
  /** Posição na lista, que não muda na partida. */
  index: number;
  kind: TargetKind;
  area: number;
  /** Vem do sorteio do tópico 45; até lá, nulo. */
  model: ModelName | null;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  /** Boia: a altura segue a água enquanto ela estiver mais alta que o chão. */
  floats: boolean;
  /** Sujeira em pé, colada num enfeite; `rotationY` é para onde ela aponta. */
  upright: boolean;
  piecesLeft: number;
  /** Dano já feito na peça da vez. A sobra nunca passa para outro alvo. */
  damage: number;
}

export interface Power {
  /** Raio de catar: o punhado e a sucção usam. */
  reachMeters: number;
  strength: number;
  capacity: number;
  priceMultiplier: number;
}

const emptyTarget = (index: number, kind: TargetKind, area: number, pieces: number): Target => ({
  index,
  kind,
  area,
  model: null,
  x: 0,
  y: 0,
  z: 0,
  rotationY: 0,
  floats: false,
  upright: false,
  piecesLeft: pieces,
  damage: 0,
});

/** Divide `total` em `parts` partes, as primeiras com uma peça a mais se não fechar. */
function split(total: number, parts: number): number[] {
  return Array.from(
    { length: parts },
    (_, i) => Math.floor(total / parts) + (i < total % parts ? 1 : 0),
  );
}

/** Todos os alvos da partida, na ordem: por área, ralo, grandes, montes, sujeiras, soltos. */
export function createTargets(): Target[] {
  const targets: Target[] = [];
  const add = (kind: TargetKind, area: number, pieces: number): void => {
    targets.push(emptyTarget(targets.length, kind, area, pieces));
  };
  for (const [area, rules] of AREAS.entries()) {
    add('drain', area, rules.piecesPerDrain);
    for (let i = 0; i < rules.bigCount; i++) add('big', area, rules.piecesPerBig);
    for (const pieces of split(rules.pilePieces, rules.piles)) add('pile', area, pieces);
    for (let i = 0; i < rules.dirtCount; i++) add('dirt', area, rules.piecesPerDirt);
    for (let i = 0; i < rules.looseCount; i++) add('loose', area, 1);
  }
  return targets;
}

/** Solto ou sujeira que a Força de agora ainda não cobre: paga como o das Folhas. */
export function isWeak(target: Target, strength: number): boolean {
  const rules = TARGET_RULES[target.kind];
  if (rules.respectsMinStrength) return false;
  return strength < (AREAS[target.area]?.minStrength ?? 0);
}

/** Quanto vale cada peça deste alvo, já com a melhoria de Preço. */
export function pieceMoney(target: Target, priceMultiplier: number, strength = Infinity): number {
  const area = AREAS[isWeak(target, strength) ? WEAK_PAY.payAsArea : target.area];
  if (!area) return 0;
  return area.moneyPerPiece * TARGET_RULES[target.kind].valueFactor * priceMultiplier;
}

export function warnTooWeak(state: GameState, area: number, events: GameEvent[]): void {
  if (state.playSeconds - state.lastTooWeakSeconds < TOO_WEAK_INTERVAL_SECONDS) return;
  state.lastTooWeakSeconds = state.playSeconds;
  events.push({ type: 'tooWeak', area });
}

/** Quantas peças o dano paga e o lugar na mochila comporta. */
function countBreakable(target: Target, damage: number, resistance: number, room: number): number {
  const breakable =
    resistance === 0 ? target.piecesLeft : Math.floor(damage / resistance + EPSILON);
  return Math.min(breakable, room, target.piecesLeft);
}

/** Acaba o alvo e, se foi a última peça da área, a área. */
export function finishTarget(state: GameState, target: Target, events: GameEvent[]): void {
  events.push({ type: 'targetCleared', target: target.index });
  const area = state.areas[target.area];
  if (!area) return;
  area.targetsLeft -= 1;
  // Raro visível ainda esperando: a área só termina quando ele for coletado.
  if (area.targetsLeft === 0 && pendingRaresIn(state, target.area) === 0) {
    events.push({ type: 'areaCleared', area: target.area });
  }
}

/**
 * Único lugar onde um alvo leva dano. Tira o que o dano paga e cabe na mochila; a sobra de dano
 * fica no próprio alvo. Devolve quantas peças saíram.
 */
export function applyDamage(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
): number {
  const target = state.targets[index];
  const area = AREAS[target?.area ?? -1];
  if (!target || !area || target.piecesLeft === 0) return 0;
  const rules = TARGET_RULES[target.kind];
  if (rules.respectsMinStrength && power.strength < area.minStrength) {
    warnTooWeak(state, target.area, events);
    return 0;
  }
  const room = rules.usesBackpack ? getFreeSpace(state, power.capacity) : target.piecesLeft;
  if (room === 0) {
    events.push({ type: 'backpackFull' });
    return 0;
  }
  const resistance = area.resistance * rules.resistanceFactor;
  const damage = target.damage + power.strength;
  const count = countBreakable(target, damage, resistance, room);
  events.push({ type: 'targetHit', target: index });
  // Parado por falta de lugar na mochila: o dano não se acumula além da peça da vez.
  target.damage = count > 0 ? Math.max(0, damage - count * resistance) : damage;
  if (count === 0) return 0;
  target.piecesLeft -= count;
  const areaState = state.areas[target.area];
  if (areaState) areaState.piecesLeft -= count * rules.weight;
  if (rules.usesBackpack) {
    addToBackpack(state, isWeak(target, power.strength) ? WEAK_PAY.payAsArea : target.area, count);
  } else
    state.money += Math.round(count * pieceMoney(target, power.priceMultiplier, power.strength));
  events.push({ type: 'pieceTaken', target: index, area: target.area, count });
  if (target.piecesLeft === 0) {
    target.damage = 0;
    finishTarget(state, target, events);
  }
  return count;
}

/**
 * Paga de uma vez todas as peças que faltam, sem usar a mochila, e acaba o alvo. É a regra do
 * objeto grande e da sujeira: o dinheiro entra quando termina, nunca aos poucos.
 */
export function payWhole(
  state: GameState,
  target: Target,
  power: Power,
  events: GameEvent[],
): number {
  const pieces = target.piecesLeft;
  target.piecesLeft = 0;
  target.damage = 0;
  state.money += Math.round(pieces * pieceMoney(target, power.priceMultiplier, power.strength));
  const areaState = state.areas[target.area];
  if (areaState) areaState.piecesLeft -= pieces * TARGET_RULES[target.kind].weight;
  events.push({ type: 'pieceTaken', target: target.index, area: target.area, count: pieces });
  return pieces;
}
