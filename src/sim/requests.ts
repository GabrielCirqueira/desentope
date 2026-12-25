import { REQUEST_MARKS } from '../config/request-card';
import { REQUEST, REQUESTS, type RequestRules } from '../config/requests';
import type { ResidentId } from '../config/residents';
import { PERKS } from '../config/shops';
import { cartCapacity } from './cart';
import type { GameEvent } from './events';
import { hasPerk } from './perks';
import { dataOf } from './region-data';
import { isCleanAround } from './repairs';
import { residentArrived, residentPose } from './residents';
import { doorPoint } from './shops';
import type { GameState } from './state';
import { getStatsOf } from './stats';

const GIVERS: readonly ResidentId[] = ['cida', 'jorge', 'manoel', 'leo'];

const areasDone = (state: GameState): number => state.areas.filter((area) => area.done).length;

/** Os moradores na praça, na ordem em que chegaram. */
function present(state: GameState): ResidentId[] {
  return GIVERS.filter((id) => residentArrived(state, id));
}

/** O primeiro alvo vivo de um tipo, que o chamado vai marcar. */
function firstTarget(state: GameState, kind: 'big' | 'pile'): number {
  return state.targets.findIndex((target) => target.kind === kind && target.piecesLeft > 0);
}

/** A primeira loja fechada com sujeira diante da porta: sem isso o pedido se cumpriria sozinho. */
function dirtyDoor(state: GameState, radius: number): number {
  return state.revival.shopOpen.findIndex((open, index) => {
    if (open) return false;
    const door = doorPoint(dataOf(state), index);
    return !isCleanAround(state, door.x, door.z, radius);
  });
}

/** O que o chamado pede existe agora na praça? */
function isPossible(state: GameState, rules: RequestRules, giver: ResidentId): boolean {
  if ((rules.region ?? 'plaza') !== state.region) return false;
  if (rules.giver !== 'any' && rules.giver !== giver) return false;
  if ((rules.minAreasDone ?? 0) > areasDone(state)) return false;
  if (rules.once && state.revival.dogFound) return false;
  if (rules.needsShop && !state.revival.shopOpen.some(Boolean)) return false;
  switch (rules.goal) {
    case 'bigPull':
      return firstTarget(state, 'big') >= 0;
    case 'pileClear':
      return firstTarget(state, 'pile') >= 0;
    case 'repairAny':
      return state.revival.repaired.some((done) => !done);
    case 'cleanDoor':
      return dirtyDoor(state, rules.amount) >= 0;
    default:
      return true;
  }
}

/** O que a pessoa ganharia em `prizeSeconds` jogando normal, medido nos últimos 5 minutos. */
function prizeFor(state: GameState): number {
  const prize = Math.max(
    REQUEST.minPrizeDollars,
    Math.round(state.revival.incomeRate * REQUEST.prizeSeconds),
  );
  return hasPerk(state, 'requestPay') ? Math.round(prize * PERKS.requestPayFactor) : prize;
}

function startGoal(state: GameState, rules: RequestRules, index: number): void {
  const request = state.revival.request;
  request.progress = 0;
  request.targetIndex = -1;
  // O ponto do pedido anterior não vale para este.
  request.spotX = 0;
  request.spotZ = 0;
  switch (rules.goal) {
    case 'bigPull':
      request.targetIndex = firstTarget(state, 'big');
      break;
    case 'pileClear':
      request.targetIndex = firstTarget(state, 'pile');
      break;
    case 'findSpot': {
      const spot = REQUEST.spotXz[index === 1 ? 0 : 1] ?? REQUEST.spotXz[0];
      request.spotX = spot[0];
      request.spotZ = spot[1];
      break;
    }
    case 'cleanDoor': {
      const door = doorPoint(dataOf(state), Math.max(0, dirtyDoor(state, rules.amount)));
      request.spotX = door.x;
      request.spotZ = door.z;
      break;
    }
    case 'cleanZone': {
      const area = Math.max(
        0,
        state.areas.findIndex((a) => !a.done),
      );
      request.spotX = state.player.x;
      request.spotZ = state.player.z;
      request.targetIndex = area;
      break;
    }
    default:
      break;
  }
}

/** Oferece um chamado, de tempos em tempos, a quem está na praça. */
export function offerRequest(state: GameState, events: GameEvent[]): void {
  const request = state.revival.request;
  if (request.stage !== 'none' || state.playSeconds < request.nextOfferSeconds) return;
  const givers = present(state);
  const options: { rule: number; giver: ResidentId }[] = [];
  for (const giver of givers) {
    for (const [rule, rules] of REQUESTS.entries()) {
      if (rule !== request.lastRule && isPossible(state, rules, giver))
        options.push({ rule, giver });
    }
  }
  if (options.length === 0) return;
  // Sem sorteio: gira pelas opções com o tempo, para a mesma partida se repetir.
  const pick = options[Math.floor(state.playSeconds) % options.length];
  const rules = pick ? REQUESTS[pick.rule] : undefined;
  if (!pick || !rules) return;
  request.stage = 'offered';
  request.seen = false;
  request.rule = pick.rule;
  request.giver = pick.giver;
  startGoal(state, rules, pick.rule);
  request.prizeDollars = prizeFor(state);
  events.push({ type: 'requestOffered', rule: pick.rule });
}

/** Ir embora é recusar: o morador pede de novo depois. */
export function declineRequest(state: GameState): void {
  const request = state.revival.request;
  if (request.stage !== 'offered' || !request.giver) return;
  const pose = residentPose(state, request.giver);
  if (!pose) return;
  const away = Math.hypot(state.player.x - pose.x, state.player.z - pose.z);
  if (away <= REQUEST.offerMeters) request.seen = true;
  if (!request.seen || away <= REQUEST_MARKS.declineMeters) return;
  request.stage = 'none';
  request.lastRule = request.rule;
  request.giver = null;
  request.nextOfferSeconds = state.playSeconds + REQUEST.minGapSeconds;
}

/** Aceita se a pessoa apertou E a menos de 2,5 m de quem pediu. */
export function acceptRequest(state: GameState, events: GameEvent[]): boolean {
  const request = state.revival.request;
  if (request.stage !== 'offered' || !request.giver) return false;
  const pose = residentPose(state, request.giver);
  if (!pose) return false;
  if (Math.hypot(state.player.x - pose.x, state.player.z - pose.z) > REQUEST.offerMeters)
    return false;
  request.stage = 'accepted';
  request.acceptedAtSeconds = state.playSeconds;
  events.push({ type: 'requestAccepted', rule: request.rule });
  return true;
}

function reached(state: GameState, x: number, z: number): boolean {
  return Math.hypot(state.player.x - x, state.player.z - z) <= REQUEST.spotMeters;
}

/** O que os eventos deste passo somam ao chamado. */
function gained(state: GameState, rules: RequestRules, events: readonly GameEvent[]): number {
  let sum = 0;
  for (const event of events) sum += eventGain(state, rules, event);
  return sum;
}

/** Quantas peças contam como "cheio": a mochila, ou o carrinho todo no chamado da feira. */
function fullLoad(state: GameState, rules: RequestRules): number {
  return rules.id === 'jorge-cart' ? cartCapacity(state) : getStatsOf(state).capacity;
}

function eventGain(state: GameState, rules: RequestRules, event: GameEvent): number {
  switch (event.type) {
    case 'pieceTaken':
      return rules.goal === 'material' ? event.count : 0;
    case 'repairDone':
      return rules.goal === 'repairAny' ? 1 : 0;
    case 'targetCleared':
      return rules.goal === 'washStains' && state.targets[event.target]?.kind === 'dirt' ? 1 : 0;
    case 'sold':
      return rules.goal === 'sellFull' && event.pieces >= fullLoad(state, rules) ? 1 : 0;
    default:
      return 0;
  }
}

/** Os chamados que dependem de um lugar ou de um alvo, e não de eventos. */
function placeDone(state: GameState, rules: RequestRules): boolean {
  const request = state.revival.request;
  const target = state.targets[request.targetIndex];
  switch (rules.goal) {
    case 'bigPull':
    case 'pileClear':
      return target !== undefined && target.piecesLeft <= 0;
    case 'findSpot':
      return reached(state, request.spotX, request.spotZ);
    case 'cleanDoor':
    case 'cleanZone':
      return isCleanAround(state, request.spotX, request.spotZ, rules.amount);
    default:
      return false;
  }
}

function progressOf(state: GameState, rules: RequestRules, events: readonly GameEvent[]): number {
  const progress = state.revival.request.progress + gained(state, rules, events);
  return placeDone(state, rules) ? rules.amount : progress;
}

export function updateRequest(state: GameState, events: GameEvent[]): void {
  const request = state.revival.request;
  const rules = REQUESTS[request.rule];
  if (request.stage !== 'accepted' || !rules) return;
  request.progress = progressOf(state, rules, events);
  if (request.progress < rules.amount) return;
  const bonus =
    rules.bonusSeconds && state.playSeconds - request.acceptedAtSeconds <= rules.bonusSeconds
      ? 2
      : 1;
  const money = request.prizeDollars * bonus;
  state.money += money;
  if (rules.once) state.revival.dogFound = true;
  state.revival.requestsDone += 1;
  request.lastRule = request.rule;
  request.stage = 'none';
  request.giver = null;
  const gap =
    REQUEST.minGapSeconds +
    ((state.revival.requestsDone * 37) % (REQUEST.maxGapSeconds - REQUEST.minGapSeconds));
  request.nextOfferSeconds = state.playSeconds + gap;
  events.push({ type: 'requestDone', rule: request.lastRule, money });
  if (rules.once) events.push({ type: 'dogFound' });
}

/** Média móvel do que a pessoa ganha por segundo, para o prêmio acompanhar o ritmo dela. */
export function trackIncome(state: GameState, dtSeconds: number): void {
  const revival = state.revival;
  const earned = Math.max(0, state.money - revival.lastMoney);
  revival.lastMoney = state.money;
  const window = 300;
  const keep = Math.max(0, 1 - dtSeconds / window);
  revival.incomeRate = revival.incomeRate * keep + earned / window;
}
