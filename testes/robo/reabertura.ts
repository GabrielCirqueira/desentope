// O robô do lote 9: conserta o que está limpo, reabre as lojas liberadas e aceita os pedidos que
// aparecem, contando a ida, a volta e o tempo de segurar o E (tópico 178).
import { REPAIR } from '#configuracao/reabertura/consertos';
import { SHOP } from '#configuracao/reabertura/lojas';
import { getStats } from '#regras/comercio/numeros-das-melhorias';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { canPay, repairStage } from '#regras/reabertura/consertos';
import { doorPoint, shopStage } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { placeAt } from '../apoio/parar-diante';
import { step } from '../apoio/passo-vigiado';

const HOLD: readonly { type: 'sellHold' }[] = [{ type: 'sellHold' }];
const TICK_SECONDS = 0.1;
const AIM_SECONDS = 0.4;
/** Segurar o E por tanto tempo e desistir. */
const GIVE_UP_SECONDS = 8;

export interface Spender {
  state: GameState;
  /** Conta o tempo de uma atividade na partida do robô. */
  spend(activity: string, seconds: number): void;
  /** Dinheiro gasto em consertos e lojas. */
  revivalSpent: { value: number };
}

/** Vai até o ponto, faz o que for, e volta ao lugar de antes, contando a ida e a volta. */
function visit(spender: Spender, x: number, z: number, act: () => number): void {
  const { state } = spender;
  const from = { x: state.player.x, z: state.player.z };
  const meters = 2 * Math.hypot(from.x - x, from.z - z);
  const walking = meters / getStats(state.levels).runMetersPerSecond + AIM_SECONDS;
  step(state, [], walking);
  placeAt(state, x, z, 1);
  const held = act();
  Object.assign(state.player, from);
  spender.spend('walk', walking);
  spender.spend('revival', held);
}

function holdUntil(state: GameState, done: () => boolean): number {
  let seconds = 0;
  step(state, [], TICK_SECONDS);
  while (!done() && seconds < GIVE_UP_SECONDS) {
    step(state, HOLD, TICK_SECONDS);
    seconds += TICK_SECONDS;
  }
  step(state, [], TICK_SECONDS);
  return seconds;
}

/** Os quatro lados de um conserto, a meia distância do alcance. */
const SIDES: readonly (readonly [number, number])[] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

/** Conserto que o robô tentou de todos os lados e não conseguiu: não repete na mesma volta. */
let gaveUp = new WeakMap<GameState, Set<string>>();

/** Uma volta nova: o que atrapalhava (o carrinho parado ali) pode ter saído. */
export function tryEverythingAgain(): void {
  gaveUp = new WeakMap();
}

function repairOne(spender: Spender, index: number): boolean {
  const { state } = spender;
  const rules = dataOf(state).repairs[index];
  if (!rules || repairStage(state, index) !== 'ready') return false;
  if (!canPay(state, index)) return false;
  const key = `${state.region}:${index}`;
  const failed = gaveUp.get(state) ?? new Set<string>();
  gaveUp.set(state, failed);
  if (failed.has(key)) return false;
  const before = state.money;
  const done = (): boolean => state.revival.repaired[index] === true;
  // Perto da barraca ou da caçamba o E é delas: como uma pessoa, muda de lado.
  for (const [dx, dz] of SIDES) {
    if (done()) break;
    const reach = REPAIR.reachMeters / 2;
    visit(spender, rules.x + dx * reach, rules.z + dz * reach, () => holdUntil(state, done));
  }
  spender.revivalSpent.value += before - state.money;
  if (!done()) failed.add(key);
  return true;
}

function reopenOne(spender: Spender, index: number): boolean {
  const { state } = spender;
  const rules = dataOf(state).shops[index];
  if (!rules || shopStage(state, index) !== 'freed') return false;
  const paid = state.revival.shopPaid[index] === true;
  if (!paid && state.money < rules.priceDollars) return false;
  const door = doorPoint(dataOf(state), index);
  const before = state.money;
  visit(spender, door.x, door.z, () =>
    holdUntil(state, () => state.revival.shopOpen[index] === true),
  );
  spender.revivalSpent.value += before - state.money;
  return true;
}

export function acceptRequest(spender: Spender): boolean {
  const { state } = spender;
  const { request } = state.revival;
  if (request.stage !== 'offered' || !request.giver) return false;
  const pose = residentPose(state, request.giver);
  if (!pose) return false;
  visit(spender, pose.x, pose.z, () => {
    step(state, [], TICK_SECONDS);
    step(state, HOLD, TICK_SECONDS);
    step(state, [], TICK_SECONDS);
    return 3 * TICK_SECONDS;
  });
  return request.stage !== 'offered';
}

/** Faz uma coisa do lote 9 que esteja ao alcance; devolve se fez. */
export function reviveOnce(spender: Spender): boolean {
  if (acceptRequest(spender)) return true;
  const data = dataOf(spender.state);
  for (const [index] of data.shops.entries()) if (reopenOne(spender, index)) return true;
  for (const [index] of data.repairs.entries()) if (repairOne(spender, index)) return true;
  return false;
}

/** Tudo que o robô consegue fazer agora, um depois do outro. */
export function reviveAll(spender: Spender): void {
  const data = dataOf(spender.state);
  for (let guard = 0; guard < data.repairs.length + data.shops.length + 2; guard++) {
    if (!reviveOnce(spender)) return;
  }
}

export const SHOP_PLANKS = SHOP.planks;
