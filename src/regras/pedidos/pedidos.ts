import type { ResidentId } from '#configuracao/moradores/moradores';
import { REQUEST_MARKS } from '#configuracao/pedidos/cartao-do-pedido';
import { NOVELTY } from '#configuracao/pedidos/novidades';
import { REQUEST, REQUESTS, type RequestRules } from '#configuracao/pedidos/pedidos';
import { PERKS } from '#configuracao/reabertura/lojas';
import { residentArrived, residentPose } from '#regras/moradores/moradores';
import { dirtyPlace, SLIDE_ID, treePlanted } from '#regras/parque/metas-dos-pedidos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { fullLoad, isPossible, startGoal } from '#regras/pedidos/metas-dos-pedidos';
import { pickTomatoes } from '#regras/pedidos/tomates';
import { isCleanAround } from '#regras/reabertura/consertos';
import { hasPerk } from '#regras/reabertura/vantagens-das-lojas';

const GIVERS: readonly ResidentId[] = ['cida', 'jorge', 'manoel', 'leo'];

/** Os moradores na praça, na ordem em que chegaram. */
function present(state: GameState): ResidentId[] {
  return GIVERS.filter((id) => residentArrived(state, id));
}

/** O que a pessoa ganharia em `prizeSeconds` jogando normal, medido nos últimos 5 minutos. */
function prizeFor(state: GameState): number {
  const prize = Math.max(
    REQUEST.minPrizeDollars,
    Math.round(state.revival.incomeRate * REQUEST.prizeSeconds),
  );
  return hasPerk(state, 'requestPay') ? Math.round(prize * PERKS.requestPayFactor) : prize;
}

/** O primeiro pedido vem de quem está perto, para a pessoa ver quem chama. */
function nearEnough(state: GameState, giver: ResidentId): boolean {
  if (state.revival.requestsDone > 0 || state.revival.request.lastRule >= 0) return true;
  if (state.playSeconds > NOVELTY.learningSeconds) return true;
  const pose = residentPose(state, giver);
  if (!pose) return false;
  const meters = Math.hypot(state.player.x - pose.x, state.player.z - pose.z);
  return meters <= NOVELTY.firstRequestMeters;
}

/** Oferece um chamado, de tempos em tempos, a quem está na praça. */
export function offerRequest(state: GameState, events: GameEvent[]): void {
  const request = state.revival.request;
  if (request.stage !== 'none' || state.playSeconds < request.nextOfferSeconds) return;
  const givers = present(state).filter((giver) => nearEnough(state, giver));
  const options: { rule: number; giver: ResidentId }[] = [];
  for (const giver of givers) {
    for (const [rule, rules] of REQUESTS.entries()) {
      if (rule !== request.lastRule && isPossible(state, rules, giver))
        options.push({ rule, giver });
    }
  }
  if (options.length === 0) {
    request.nextOfferSeconds = state.playSeconds + REQUEST.retrySeconds;
    return;
  }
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
    case 'plantTree':
      return treePlanted(state);
    case 'slide':
      // Pelo que ficou marcado: o brinquedo é usado depois desta conferência, no mesmo passo.
      return state.toys.used.includes(SLIDE_ID);
    case 'cleanPlaces': {
      // A marca passa para o próximo móvel sujo; sem nenhum, está feito.
      const next = dirtyPlace(state, rules);
      if (next) Object.assign(request, { spotX: next.x, spotZ: next.z });
      return next === null;
    }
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
  request.progress =
    rules.goal === 'tomatoes' ? pickTomatoes(state, events) : progressOf(state, rules, events);
  if (request.progress < rules.amount) return;
  const bonus =
    rules.bonusSeconds && state.playSeconds - request.acceptedAtSeconds <= rules.bonusSeconds
      ? 2
      : 1;
  const money = request.prizeDollars * bonus;
  state.money += money;
  if (rules.bone) state.revival.boneFound = true;
  else if (rules.once) state.revival.dogFound = true;
  state.revival.requestsDone += 1;
  request.lastRule = request.rule;
  request.stage = 'none';
  request.giver = null;
  const gap =
    REQUEST.minGapSeconds +
    ((state.revival.requestsDone * 37) % (REQUEST.maxGapSeconds - REQUEST.minGapSeconds));
  request.nextOfferSeconds = state.playSeconds + gap;
  events.push({ type: 'requestDone', rule: request.lastRule, money });
  if (rules.once && !rules.bone) events.push({ type: 'dogFound' });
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
