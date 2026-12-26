// O robô cumprindo um pedido aceito, só com as ferramentas que a pessoa tem (F20, tópico 173).

import { TAKEN_BY } from '#configuracao/ferramentas/comum/ferramentas';
import { CAMERA } from '#configuracao/jogador/camera';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import {
  type GoalKind,
  REQUESTS,
  type RequestRules,
  TOMATO_HUNT,
} from '#configuracao/pedidos/pedidos';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { getStats } from '#regras/comercio/numeros-das-melhorias';
import { cartCapacity, cartCount, parkCartAtPlayer } from '#regras/feira/carrinho';
import { materialOf, ownsTool } from '#regras/ferramentas/comum/posse-e-troca';
import { rakeCount, rakeRoom } from '#regras/ferramentas/rastelo/rastelo';
import type { Target } from '#regras/lixo/alvos/alvos';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { getBackpackCount, getFreeSpace } from '#regras/lixo/mochila/mochila';
import { hasSludgeAt } from '#regras/lodo/lodo';
import type { Action } from '#regras/partida/acoes';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { placeAt, standAtDumpster, standAtTarget } from '../apoio/parar-diante';
import { step } from '../apoio/passo-vigiado';
import { reviveOnce } from './reabertura';

const USE: readonly Action[] = [{ type: 'use' }];
const SELL: readonly Action[] = [{ type: 'sellHold' }];
const TICK_SECONDS = 0.1;
/** Desiste de um alvo depois deste tempo. */
const GIVE_UP_SECONDS = 420;
const SPOT_GIVE_UP_SECONDS = 20;
const JET_STAND_METERS = 1.8;
/** Sem a mancha sair, tenta de outro lado. */
const SIDE_TICKS = 100;

const open = (state: GameState): boolean => state.revival.request.stage === 'accepted';

function sell(state: GameState): void {
  standAtDumpster(state);
  // O carrinho, se a pessoa o encheu, vai junto até a caçamba.
  if (cartCount(state) > 0) parkCartAtPlayer(state);
  step(state, [], TICK_SECONDS);
  for (let t = 0; t < 15 && getBackpackCount(state) + cartCount(state) > 0; t += TICK_SECONDS)
    step(state, SELL, TICK_SECONDS);
  step(state, [], TICK_SECONDS);
}

const isFull = (state: GameState): boolean =>
  getFreeSpace(state, getStats(state.levels).capacity) === 0;

/** Pega uma ferramenta que a pessoa tem e que tira o alvo; o solto sai com o Escovão. */
function equip(state: GameState, target: Target): boolean {
  const options = target.kind === 'loose' ? (['scrubber'] as const) : TAKEN_BY[materialOf(target)];
  const tool = options.find((option) => ownsTool(state.tools, option));
  if (!tool) return false;
  step(state, [{ type: 'selectTool', tool }], 0);
  step(state, [], 0.5);
  return true;
}

/** O jato lava onde a água bate: mira-se a mancha, de um dos quatro lados. */
function aimJet(state: GameState, target: Target, side: number): void {
  const yaw = (side * Math.PI) / 2;
  const x = target.x + Math.sin(yaw) * JET_STAND_METERS;
  const z = target.z + Math.cos(yaw) * JET_STAND_METERS;
  const y = dataOf(state).ground.heightAt(x, z) ?? target.y;
  const pitch = Math.atan2(target.y - y - CAMERA.eyeHeightMeters, JET_STAND_METERS);
  Object.assign(state.player, { x, y, z, yaw, pitch });
  Object.assign(state.previousPlayer, state.player);
}

/** O que sobra de um monte caído se cata passando o Escovão. */
const fallen = (target: Target): boolean =>
  target.kind === 'pile' && target.piecesLeft <= target.pieces / 4;

function aim(state: GameState, target: Target, tick: number): void {
  if (target.kind === 'dirt') aimJet(state, target, Math.floor(tick / SIDE_TICKS) % 4);
  else if (target.kind === 'loose' || fallen(target)) placeAt(state, target.x, target.z, 1);
  else standAtTarget(state, target);
}

/** Usa a ferramenta no alvo até ele acabar ou o pedido se cumprir. */
function clear(state: GameState, target: Target, going = open): void {
  if (areasToUnlock(state, target) > 0 || !equip(state, target)) return;
  const ticks = GIVE_UP_SECONDS / TICK_SECONDS;
  for (let i = 0; i < ticks && target.piecesLeft > 0 && going(state); i++) {
    if (isFull(state)) sell(state);
    if (fallen(target)) step(state, [{ type: 'selectTool', tool: 'scrubber' }], 0);
    aim(state, target, i);
    // Solta quando o rastelo enche e quando a marreta chega ao alto: é soltando que ela bate.
    const raised = state.tools.held === 'sledgehammer' && state.gesture.swing.lift >= 1;
    const load = rakeCount(state);
    const free = getFreeSpace(state, getStats(state.levels).capacity);
    const release = raised || (load > 0 && (rakeRoom(state) === 0 || load >= free));
    step(state, release ? [] : USE, TICK_SECONDS);
  }
}

/** Limpa um círculo: primeiro o que está em cima, depois o lodo, nos pontos em que o jogo olha. */
export function cleanCircle(
  state: GameState,
  x: number,
  z: number,
  radius: number,
  going = open,
  counts: (target: Target) => boolean = () => true,
): void {
  clearWhile(
    state,
    (t) =>
      t.kind !== 'loose' &&
      t.kind !== 'drain' &&
      counts(t) &&
      Math.hypot(t.x - x, t.z - z) <= radius + TARGET_RADIUS_METERS.pile,
    going,
  );
  step(state, [{ type: 'selectTool', tool: 'scrubber' }], 0);
  step(state, [], 0.5);
  for (const spot of spotsIn(x, z, radius)) {
    for (let t = 0; t < SPOT_GIVE_UP_SECONDS && going(state); t += TICK_SECONDS) {
      if (!hasSludgeAt(state.sludge, spot.x, spot.z)) break;
      if (isFull(state)) sell(state);
      placeAt(state, spot.x, spot.z, 1);
      step(state, USE, TICK_SECONDS);
    }
  }
}

/** Os pontos de um círculo, de meio em meio raio. Os cantos ficam fora: o jogo não os olha. */
function spotsIn(x: number, z: number, radius: number): { x: number; z: number }[] {
  const spots: { x: number; z: number }[] = [];
  for (let dx = -radius; dx <= radius; dx += radius / 2) {
    for (let dz = -radius; dz <= radius; dz += radius / 2) {
      if (Math.hypot(dx, dz) <= radius) spots.push({ x: x + dx, z: z + dz });
    }
  }
  return spots;
}

/** Tira alvos, um a um, até o pedido se cumprir. */
function clearWhile(state: GameState, wanted: (target: Target) => boolean, going = open): void {
  // Primeiro as áreas moles, como quem joga.
  const easiest = [...state.targets].sort((a, b) => a.area - b.area);
  for (const target of easiest) {
    if (!going(state)) return;
    if (target.piecesLeft > 0 && wanted(target)) clear(state, target, going);
  }
}

function fillAndSell(state: GameState): void {
  for (const target of state.targets) {
    if (!open(state)) return;
    if (target.kind !== 'drain' && target.kind !== 'big') clear(state, target);
    if (isFull(state)) sell(state);
  }
}

/** Enche o carrinho, que fica sempre ao lado para puxar o lixo, e vende. */
function fillCart(state: GameState): void {
  const full = () => cartCount(state) >= cartCapacity(state);
  const going = (now: GameState) => {
    parkCartAtPlayer(now);
    return !full() && open(now);
  };
  for (const target of state.targets) {
    if (!open(state) || full()) break;
    if (target.kind !== 'drain' && target.kind !== 'big') clear(state, target, going);
  }
  sell(state);
}

/** Passa por cima de cada tomate. */
function pickAll(state: GameState): void {
  for (const [x, z] of TOMATO_HUNT.spots) {
    Object.assign(state.player, { x, z });
    Object.assign(state.previousPlayer, state.player);
    step(state, [], TICK_SECONDS);
  }
}

function cleanPlaces(state: GameState, rules: RequestRules): void {
  for (const [x, z] of rules.places ?? []) cleanCircle(state, x, z, rules.amount);
}

/** Lava o lugar, monta o escorregador e desce. */
function rideSlide(state: GameState): void {
  const { spotX, spotZ } = state.revival.request;
  cleanCircle(state, spotX, spotZ, REPAIR.cleanRadiusMeters);
  repair(state);
  Object.assign(state.player, { x: spotX, z: spotZ });
  Object.assign(state.previousPlayer, state.player);
  step(state, [], TICK_SECONDS);
  step(state, [{ type: 'sellHold' }], TICK_SECONDS);
  step(state, [], TICK_SECONDS);
}

/** Reabre e conserta o que estiver liberado, até o conserto do pedido acontecer. */
function repair(state: GameState): void {
  const limit = dataOf(state).repairs.length + dataOf(state).shops.length;
  const spender = { state, spend: () => {}, revivalSpent: { value: 0 } };
  for (let i = 0; i < limit && open(state); i++) {
    if (!reviveOnce(spender)) return;
  }
}

/** Limpa o lugar da barraca pedida, se preciso, e conserta. */
function build(state: GameState, rules: RequestRules): void {
  const { spotX, spotZ } = state.revival.request;
  if (rules.cleanFirst) cleanCircle(state, spotX, spotZ, REPAIR.cleanRadiusMeters);
  repair(state);
}

type Deed = (state: GameState, rules: RequestRules) => void;

const clearMarked: Deed = (state) => {
  const target = state.targets[state.revival.request.targetIndex];
  if (target) clear(state, target);
};

const cleanSpot: Deed = (state, rules) =>
  cleanCircle(state, state.revival.request.spotX, state.revival.request.spotZ, rules.amount);

/** O que o robô faz para cada tipo de pedido. */
const DO: Record<GoalKind, Deed> = {
  findSpot: (state) => placeAt(state, state.revival.request.spotX, state.revival.request.spotZ, 1),
  cleanDoor: cleanSpot,
  cleanZone: cleanSpot,
  bigPull: clearMarked,
  pileClear: clearMarked,
  material: (state) => clearWhile(state, (t) => t.kind !== 'drain' && t.kind !== 'big'),
  washStains: (state) => clearWhile(state, (t) => materialOf(t) === 'stain'),
  sellFull: (state, rules) => (rules.id === 'jorge-cart' ? fillCart : fillAndSell)(state),
  repairAny: build,
  tomatoes: pickAll,
  plantTree: (state, rules) => build(state, { ...rules, cleanFirst: true }),
  cleanPlaces,
  slide: rideSlide,
};

/** Faz o que o pedido aceito pede. Devolve se ele foi cumprido. */
export function fulfill(state: GameState): boolean {
  const rules = REQUESTS[state.revival.request.rule];
  if (!rules || !open(state)) return false;
  const before = state.revival.requestsDone;
  DO[rules.goal](state, rules);
  step(state, [], TICK_SECONDS);
  return state.revival.requestsDone > before;
}
