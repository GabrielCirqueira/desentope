import type { ModelName } from '#configuracao/cena/modelos';
import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import type { LayerId } from '#configuracao/lixo/resistencia';
import { BIG_EFFECTS, PILE, TARGET_RULES, type TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import { VENDING_CANS } from '#configuracao/objetos-grandes/espetaculo';
import { pieceValue, sellPieces } from '#regras/comercio/venda';
import { cartRoom, storeCollected } from '#regras/feira/carrinho';
import { addToRake, rakeRoom } from '#regras/ferramentas/rastelo/rastelo';
import { addToBackpack, getFreeSpace } from '#regras/lixo/mochila/mochila';
import { payCents } from '#regras/lodo/escovao';
import { clearCircle } from '#regras/lodo/lodo';
import { spillCans } from '#regras/objetos-grandes/latinhas-da-maquina';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

// Folga para a divisão não perder uma peça por erro de ponto flutuante.
const EPSILON = 1e-9;

export interface Target {
  /** Posição na lista, que não muda na partida. */
  index: number;
  kind: TargetKind;
  area: number;
  /** Do que é feito: na feira e no parque, 30% dos alvos são do segundo material da área. */
  material: LayerId;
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
  /** Peças do começo. */
  pieces: number;
  /** Dano já feito na peça da vez. A sobra nunca passa para outro alvo. */
  damage: number;
  /** Quanto a mangueira já lavou do monte, de 0 a 1. */
  wash: number;
}

export interface Power {
  /** Raio de catar: o punhado e a sucção usam. */
  reachMeters: number;
  strength: number;
  capacity: number;
  /** As peças saem juntas, neste número (o pegador e o gancho com nível). */
  atOnce?: number;
  /** Sai no máximo este tanto de peças. */
  most?: number;
  /** Vai para a mochila mesmo com o rastelo na mão. */
  direct?: boolean;
  /** Vai direto para a caçamba, vendido, sem passar pela mochila. */
  toDumpster?: boolean;
}

const emptyTarget = (
  index: number,
  kind: TargetKind,
  area: number,
  material: LayerId,
  pieces: number,
): Target => ({
  index,
  kind,
  area,
  material,
  model: null,
  x: 0,
  y: 0,
  z: 0,
  rotationY: 0,
  floats: false,
  upright: false,
  piecesLeft: pieces,
  pieces,
  damage: 0,
  wash: 0,
});

/** Divide `total` em `parts` partes, as primeiras com uma peça a mais se não fechar. */
function split(total: number, parts: number): number[] {
  return Array.from(
    { length: parts },
    (_, i) => Math.floor(total / parts) + (i < total % parts ? 1 : 0),
  );
}

/** Todos os alvos da partida, na ordem: por área, ralo, grandes, montes, sujeiras, soltos. */
export function createTargets(data: RegionData): Target[] {
  const targets: Target[] = [];
  const add = (kind: TargetKind, area: number, pieces: number): void => {
    const material = data.areas[area]?.id ?? 'leaves';
    targets.push(emptyTarget(targets.length, kind, area, material, pieces));
  };
  for (const [area, rules] of data.areas.entries()) {
    add('drain', area, rules.piecesPerDrain);
    for (let i = 0; i < rules.bigCount; i++) add('big', area, rules.piecesPerBig);
    for (const pieces of split(rules.pilePieces, rules.piles)) add('pile', area, pieces);
    for (let i = 0; i < rules.dirtCount; i++) add('dirt', area, rules.piecesPerDirt);
    for (let i = 0; i < rules.looseCount; i++) add('loose', area, 1);
  }
  return targets;
}

/** Quanto vale cada peça deste alvo, já com a melhoria de Preço. */
export function pieceMoney(data: RegionData, target: Target): number {
  const area = data.areas[target.area];
  if (!area) return 0;
  return area.moneyPerPiece * TARGET_RULES[target.kind].valueFactor;
}

/** O monte no último quarto: as peças ficam no chão e se catam passando por cima. */
export const isCollapsed = (target: Target): boolean =>
  target.kind === 'pile' &&
  target.piecesLeft > 0 &&
  target.piecesLeft <= target.pieces * PILE.looseShare;

/** Quantas levas já caíram do monte. */
function fallsOf(target: Target): number {
  if (target.kind !== 'pile' || target.piecesLeft === 0) return 0;
  return Math.floor((1 - target.piecesLeft / target.pieces) * PILE.falls);
}

/** Quantas peças o dano paga e o lugar na mochila comporta. */
function countBreakable(
  target: Target,
  damage: number,
  resistance: number,
  room: number,
  atOnce = 1,
): number {
  const breakable =
    resistance === 0 ? target.piecesLeft : Math.floor(damage / resistance + EPSILON);
  const most = Math.min(room, target.piecesLeft);
  // Ainda não dá para o punhado todo: o dano espera, e elas saem juntas.
  return breakable < Math.min(atOnce, most) ? 0 : Math.min(breakable, most);
}

/** Acaba o alvo e, se foi a última peça da área, a área. */
/** O que cada objeto grande faz ao sair: lava em volta ou solta o dinheiro que guardava. */
function applyBigEffect(state: GameState, target: Target, events: GameEvent[]): void {
  if (target.model === 'water-tank') {
    clearCircle(state.sludge, target.x, target.z, BIG_EFFECTS.waterTankWashMeters);
  } else if (target.model === 'kiddie-pool') {
    clearCircle(state.sludge, target.x, target.z, BIG_EFFECTS.kiddiePoolWashMeters);
  }
  if (target.model === VENDING_CANS.machine) spillCans(state, target);
  const coins = BIG_EFFECTS.coinsDollars[target.model ?? ''] ?? 0;
  if (coins <= 0) return;
  state.money += coins;
  events.push({ type: 'bigBonus', money: coins, x: target.x, z: target.z });
}

export function finishTarget(state: GameState, target: Target, events: GameEvent[]): void {
  events.push({ type: 'targetCleared', target: target.index });
  if (target.kind === 'big') applyBigEffect(state, target, events);
  const area = state.areas[target.area];
  if (!area) return;
  area.targetsLeft -= 1;
}

/** Quantas peças ainda cabem: no rastelo, na mochila (com o carrinho) ou, sem mochila, todas. */
function roomFor(state: GameState, target: Target, power: Power, raking: boolean): number {
  if (raking) return rakeRoom(state);
  if (power.toDumpster || !TARGET_RULES[target.kind].usesBackpack) return target.piecesLeft;
  return getFreeSpace(state, power.capacity) + cartRoom(state);
}

/** Peça de monte lavado paga um pouco mais, na hora. */
function payWashed(state: GameState, target: Target, count: number): void {
  if (target.wash < 1) return;
  payCents(state, count * pieceValue(state, target.area) * GESTURES.hose.washedBonus);
}

/** Para onde vão as peças que saíram: o rastelo, a mochila ou, sem mochila, direto em dinheiro. */
function keepPieces(state: GameState, target: Target, count: number, raking: boolean): void {
  if (raking) addToRake(state, target.area, count);
  else if (TARGET_RULES[target.kind].usesBackpack) {
    storeCollected(state, target.area, count, (area, pieces) => addToBackpack(state, area, pieces));
  } else state.money += Math.round(count * pieceMoney(dataOf(state), target));
}

/** O monte que passou de um degrau de queda avisa. */
function reportFall(target: Target, before: number, events: GameEvent[]): void {
  if (fallsOf(target) <= before) return;
  events.push({ type: 'pileFell', target: target.index, collapsed: isCollapsed(target) });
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
  const area = dataOf(state).areas[target?.area ?? -1];
  if (!target || !area || target.piecesLeft === 0) return 0;
  const rules = TARGET_RULES[target.kind];
  // Com o rastelo, as folhas grudam nele e só vão para a mochila ao soltar.
  const raking = state.tools.held === 'rake' && rules.usesBackpack && !power.direct;
  const room = roomFor(state, target, power, raking);
  if (room === 0) {
    if (!raking) events.push({ type: 'backpackFull' });
    return 0;
  }
  // Desabado, as peças estão soltas: saem sem dano.
  const resistance = isCollapsed(target) ? 0 : area.resistance * rules.resistanceFactor;
  const damage = target.damage + power.strength;
  const most = Math.min(room, power.most ?? room);
  const count = countBreakable(target, damage, resistance, most, power.atOnce);
  events.push({ type: 'targetHit', target: index });
  // Parado por falta de lugar na mochila: o dano não se acumula além da peça da vez.
  target.damage = count > 0 ? Math.max(0, damage - count * resistance) : damage;
  if (count === 0) return 0;
  const fallen = fallsOf(target);
  target.piecesLeft -= count;
  const areaState = state.areas[target.area];
  if (areaState) areaState.piecesLeft -= count * rules.weight;
  if (power.toDumpster) sellPieces(state, target.area, count, events);
  else keepPieces(state, target, count, raking);
  payWashed(state, target, count);
  events.push({ type: 'pieceTaken', target: index, area: target.area, count });
  reportFall(target, fallen, events);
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
export function payWhole(state: GameState, target: Target, events: GameEvent[]): number {
  const pieces = target.piecesLeft;
  target.piecesLeft = 0;
  target.damage = 0;
  state.money += Math.round(pieces * pieceMoney(dataOf(state), target));
  const areaState = state.areas[target.area];
  if (areaState) areaState.piecesLeft -= pieces * TARGET_RULES[target.kind].weight;
  events.push({ type: 'pieceTaken', target: target.index, area: target.area, count: pieces });
  return pieces;
}
