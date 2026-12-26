// O jogador automático: passa a ferramenta em faixas, puxa o que se puxa, vende quando enche e
// compra pelo E. Tudo pelo `step` de verdade; só o caminhar é um salto, com o tempo contado.

import { GARI_TOOL_IDS, type GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { drainLeftToClean } from '#regras/agua/ralos';
import { getUpgradeCost } from '#regras/comercio/melhorias';
import { getStats } from '#regras/comercio/numeros-das-melhorias';
import { cartAvailable, cartCount, cartRoom, parkCartAtPlayer } from '#regras/feira/carrinho';
import {
  getToolCost,
  neededTool,
  ownsTool,
  toolTakes,
} from '#regras/ferramentas/comum/posse-e-troca';
import { rakeCount, rakeRoom } from '#regras/ferramentas/rastelo/rastelo';
import { settleCity } from '#regras/final/final';
import type { Target } from '#regras/lixo/alvos/alvos';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { getBackpackCount, getFreeSpace } from '#regras/lixo/mochila/mochila';
import { getFloorTool } from '#regras/lodo/escovao';
import { hasSludgeAt } from '#regras/lodo/lodo';
import { cellX, cellZ } from '#regras/lodo/lodo-que-conta';
import { bigTotal } from '#regras/objetos-grandes/objetos-grandes';
import type { Action } from '#regras/partida/acoes';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { getVisibleRareItems } from '#regras/raros/raros';
import { repairStage } from '#regras/reabertura/consertos';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { enterRegion, gateStage, openRegion } from '#regras/regioes/regioes';
import {
  placeAt,
  standAtDumpster,
  standAtPlug,
  standAtShop,
  standAtTarget,
} from '../apoio/parar-diante';
import { step } from '../apoio/passo-vigiado';
import type { Strategy } from './estrategias';
import { reviveAll, tryEverythingAgain } from './reabertura';
import { areaOrder, type Route } from './rotas';

export interface Run {
  totalSeconds: number;
  /** Momento em que cada área acabou. */
  areaEndSeconds: number[];
  purchaseSeconds: number[];
  /** Quando apareceu algo novo: compra, área, região, conserto, loja ou pedido (F41). */
  newsSeconds: number[];
  /** Quantas dessas coisas já tinham acontecido na última olhada. */
  newsCount: number;
  /** Quando a pessoa pagou por algo: melhoria, ferramenta, conserto, loja ou portão. */
  paidSeconds: number[];
  paidCount: number;
  /** Segundos em cada atividade: `clean` (tirando lodo), `pass` (no limpo), `pile`, `big`, `drain`,
   * `sell`, `walk`, `finale`. */
  activitySeconds: Record<string, number>;
  /** O mesmo, área por área. */
  areaSeconds: Record<string, number>[];
  /** Quanto do dinheiro veio do lodo. */
  sludgeMoney: number;
  /** Dinheiro gasto em consertos e lojas. */
  revivalSpent: number;
  /** Dinheiro gasto em melhorias. */
  purchaseSpent: number;
  /** O maior tempo seguido na mesma atividade (andar não interrompe). */
  longestStreakSeconds: number;
  state: GameState;
}

const USE: readonly Action[] = [{ type: 'use' }];
/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const TICK_SECONDS = 0.1;
/** Mirar ou virar para o próximo ponto leva este tempo. */
const AIM_SECONDS = 0.4;
/** Faixas entre um monte e outro: quem joga varia. */
const LANES_BETWEEN_PULLS = 2;
/** Juntando para uma ferramenta, a melhoria tem de custar no máximo esta parte dela. */
const CHEAP_SHARE = 0.25;
const LANE_OVERLAP = 0.9;
const DONE_SHARE = 0.01;
/** Olhando para o chão, a cabeça fica no ponto mais perto. */
/** Um alvo que não se resolve neste tempo fica para depois. */
const GIVE_UP_SECONDS = 90;
/** Segurar E na caçamba: desiste se a mochila não esvaziar. */
const SELL_GIVE_UP_SECONDS = 10;
/** Trocar de ferramenta leva um instante (aperta uma tecla e a mão sobe). */
const TOOL_SWAP_SECONDS = 0.5;
const LIMIT_SECONDS = 6 * 3600;

interface Session {
  state: GameState;
  run: Run;
  choose: Strategy;
  streak: { name: string; seconds: number };
  /** A área em que o robô está. */
  area: number;
  /** Se o robô conserta, reabre e atende (o jeito "faz tudo"). */
  revive: boolean;
  revivalSpent: { value: number };
  /** Se o robô empurra o carrinho (só na feira). */
  cart: boolean;
  /** Compra as ferramentas nesta ordem; sem isto, já começa com todas. */
  toolOrder?: readonly GariToolId[] | undefined;
}

const sum = (values: (number | undefined)[]) =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0);

/** Quantas coisas a pessoa já pagou: só cresce. */
const countPaid = ({ levels, tools, regionsOpen, revival }: GameState): number =>
  sum(Object.values(levels)) +
  sum(Object.values(tools.levels)) +
  regionsOpen.length +
  revival.repaired.filter(Boolean).length +
  revival.shopOpen.filter(Boolean).length;

/** Tudo que a pessoa já ganhou de novo, somado: só cresce. */
function countNews(state: GameState): number {
  const { revival, regionProgress } = state;
  return (
    countPaid(state) +
    sum(Object.values(regionProgress)) +
    state.areas.filter((area) => area.done).length +
    revival.requestsDone
  );
}

function spend(session: Session, activity: string, seconds: number): void {
  const { run, streak } = session;
  run.activitySeconds[activity] = (run.activitySeconds[activity] ?? 0) + seconds;
  run.totalSeconds += seconds;
  const count = countNews(session.state);
  if (count > run.newsCount) run.newsSeconds.push(run.totalSeconds);
  run.newsCount = count;
  const paid = countPaid(session.state);
  if (paid > run.paidCount) run.paidSeconds.push(run.totalSeconds);
  run.paidCount = paid;
  const here = run.areaSeconds[session.area] ?? {};
  here[activity] = (here[activity] ?? 0) + seconds;
  run.areaSeconds[session.area] = here;
  if (activity === 'walk') return;
  if (streak.name !== activity) Object.assign(streak, { name: activity, seconds: 0 });
  streak.seconds += seconds;
  run.longestStreakSeconds = Math.max(run.longestStreakSeconds, streak.seconds);
}

/** Vai à barraca, compra o que a estratégia escolhe e volta, contando a ida e a volta. */
function revive(session: Session): void {
  if (!session.revive) return;
  reviveAll({
    state: session.state,
    spend: (activity, seconds) => spend(session, activity, seconds),
    revivalSpent: session.revivalSpent,
  });
}

function buy(session: Session): void {
  revive(session);
  buyNextTool(session);
  const { state, run, choose } = session;
  // Juntando para uma ferramenta, só compra o que custa bem menos que ela.
  const saving = toolPrice(session);
  const pick = (): ReturnType<Strategy> => {
    const next = choose(state);
    // A primeira compra ninguém adia.
    if (!next || saving === null || run.purchaseSeconds.length === 0) return next;
    return getUpgradeCost(next, state.levels[next]) <= saving * CHEAP_SHARE ? next : null;
  };
  let upgrade = pick();
  if (!upgrade) return;
  const { x, z } = state.player;
  const { runMetersPerSecond } = getStats(state.levels);
  standAtShop(state);
  const meters = 2 * Math.hypot(x - state.player.x, z - state.player.z);
  const seconds = meters / runMetersPerSecond + AIM_SECONDS;
  step(state, [], seconds);
  spend(session, 'walk', seconds);
  for (; upgrade; upgrade = pick()) {
    const before = state.money;
    step(state, [{ type: 'buyUpgrade', upgrade }], 0);
    run.purchaseSpent += before - state.money;
    run.purchaseSeconds.push(run.totalSeconds);
  }
  Object.assign(state.player, { x, z });
}

/** A próxima ferramenta da ordem que ainda falta. */
const nextTool = ({ state, toolOrder }: Session): GariToolId | undefined =>
  toolOrder?.find((tool) => !ownsTool(state.tools, tool));

const toolPrice = (session: Session): number | null => {
  const tool = nextTool(session);
  return tool ? getToolCost(session.state, tool) : null;
};

/** Com todas na mão, um nível de ferramenta quando sai barato perto da próxima melhoria. */
function toolLevel({ state, toolOrder, choose }: Session): GariToolId | undefined {
  if (!toolOrder) return undefined;
  const cost = (tool: GariToolId) => getToolCost(state, tool) ?? Number.POSITIVE_INFINITY;
  const [cheapest] = [...toolOrder].sort((a, b) => cost(a) - cost(b));
  const upgrade = choose(state);
  const limit = upgrade
    ? getUpgradeCost(upgrade, state.levels[upgrade]) * CHEAP_SHARE
    : state.money;
  return cheapest && cost(cheapest) <= limit ? cheapest : undefined;
}

/** Vai à barraca e compra a ferramenta da vez, contando a ida e a volta. */
function buyNextTool(session: Session): void {
  const { state, run } = session;
  const tool = nextTool(session) ?? toolLevel(session);
  const price = tool ? getToolCost(state, tool) : null;
  if (!tool || price === null || state.money < price) return;
  const { x, z } = state.player;
  standAtShop(state);
  const meters = 2 * Math.hypot(x - state.player.x, z - state.player.z);
  const seconds = meters / getStats(state.levels).runMetersPerSecond + AIM_SECONDS;
  step(state, [], seconds);
  spend(session, 'walk', seconds);
  step(state, [{ type: 'buyTool', tool }], 0);
  run.purchaseSpent += price;
  run.purchaseSeconds.push(run.totalSeconds);
  Object.assign(state.player, { x, z });
}

/** Objeto grande duro demais para a força de agora: a pessoa volta mais tarde. */
function tooHard(state: GameState, target: Target): boolean {
  if (target.kind !== 'big') return false;
  const { strength, pullsPerSecond } = getStats(state.levels);
  const left = bigTotal(dataOf(state), target) - target.damage;
  return left > strength * pullsPerSecond * GIVE_UP_SECONDS;
}

/** O alvo sai com o que a pessoa tem (o solto sai passando o Escovão). */
const canTake = (session: Session, target: Target): boolean =>
  !session.toolOrder ||
  // O concreto ainda preso (D8) espera como o que pede ferramenta.
  (areasToUnlock(session.state, target) === 0 &&
    (target.kind === 'loose' ||
      (ownsTool(session.state.tools, neededTool(target, session.state.tools)) &&
        !tooHard(session.state, target))));

/** O robô é dono de todas as ferramentas (a compra delas ainda não entra na conta, tópico 158). */
function ownAllTools(state: GameState): void {
  for (const tool of GARI_TOOL_IDS) state.tools.levels[tool] ??= 1;
}

/** Troca para a ferramenta que tira o alvo, contando o tempo da troca. */
function equipFor(session: Session, target: Target): void {
  const { state } = session;
  if (!session.toolOrder) ownAllTools(state);
  if (toolTakes(state.tools.held, target)) return;
  step(state, [{ type: 'selectTool', tool: neededTool(target, state.tools) }], 0);
  step(state, [], TOOL_SWAP_SECONDS);
  spend(session, 'swap', TOOL_SWAP_SECONDS);
}

/** Pega o Escovão (limpar lodo e catar solto passando), contando a troca. */
function equipScrubber(session: Session): void {
  const { state } = session;
  if (!session.toolOrder) ownAllTools(state);
  if (state.tools.held === 'scrubber') return;
  step(state, [{ type: 'selectTool', tool: 'scrubber' }], 0);
  step(state, [], TOOL_SWAP_SECONDS);
  spend(session, 'swap', TOOL_SWAP_SECONDS);
}

/** Um passo segurando o botão, com o tempo contado. */
function hold(session: Session, activity: string): void {
  const { state, run } = session;
  const before = state.money;
  for (const event of step(state, USE, TICK_SECONDS)) {
    if (event.type === 'areaCleared') run.areaEndSeconds.push(run.totalSeconds);
  }
  // Segurando a ferramenta de chão: limpar só conta quando sai lodo.
  const wiping = activity === 'clean';
  const out = state.floorTool.removed > 0;
  if (wiping && out) run.sludgeMoney += Math.max(0, state.money - before);
  spend(session, wiping && !out ? 'pass' : activity, TICK_SECONDS);
  buy(session);
}

function walk(session: Session, x: number, z: number): void {
  const { state } = session;
  const meters = Math.hypot(x - state.player.x, z - state.player.z);
  const seconds = meters / getStats(state.levels).runMetersPerSecond + AIM_SECONDS;
  step(state, [], seconds);
  spend(session, 'walk', seconds);
  // Quem tem o carrinho o empurra junto: ele fica ao lado de onde a pessoa trabalha.
  if (session.cart && cartAvailable(state)) parkCartAtPlayer(state);
}

const isFull = (state: GameState): boolean =>
  getFreeSpace(state, getStats(state.levels).capacity) === 0 &&
  (!cartAvailable(state) || cartRoom(state) === 0);

/** Vai à caçamba, vende e volta. */
function sell(session: Session): void {
  const { state } = session;
  if (getBackpackCount(state) + cartCount(state) === 0) return;
  const { x, z } = state.player;
  const { runMetersPerSecond } = getStats(state.levels);
  standAtDumpster(state);
  const meters = 2 * Math.hypot(x - state.player.x, z - state.player.z);
  const walking = meters / runMetersPerSecond + AIM_SECONDS;
  step(state, [], walking);
  // Segura E até a mochila esvaziar (tópico 147).
  let selling = 0;
  while (getBackpackCount(state) + cartCount(state) > 0 && selling < SELL_GIVE_UP_SECONDS) {
    step(state, [{ type: 'sellHold' }], TICK_SECONDS);
    selling += TICK_SECONDS;
  }
  step(state, [], TICK_SECONDS);
  spend(session, 'sell', walking + selling);
  Object.assign(state.player, { x, z });
  buy(session);
}

/** Rastelo cheio, ou com o que a mochila ainda aguenta: solta o botão um instante. */
function unloadRake(session: Session): void {
  const { state } = session;
  const load = rakeCount(state);
  const free = getFreeSpace(state, getStats(state.levels).capacity) + cartRoom(state);
  if (load === 0 || (rakeRoom(state) > 0 && load < free)) return;
  step(state, [], TICK_SECONDS);
  spend(session, 'pile', TICK_SECONDS);
}

/** Puxa (ou arranca, ou desentope) um alvo mirado até ele acabar. */
function pull(session: Session, target: Target): void {
  const { state } = session;
  walk(session, target.x, target.z);
  equipFor(session, target);
  for (let t = 0; t < GIVE_UP_SECONDS && target.piecesLeft > 0; t += TICK_SECONDS) {
    if (target.kind === 'pile' && isFull(state)) sell(session);
    // Monte desabado: o resto se cata passando a ferramenta.
    if (target.kind === 'pile' && target.piecesLeft <= target.pieces / 4) return;
    standAtTarget(state, target);
    unloadRake(session);
    // Gancho gasto: a pessoa solta o botão antes de jogar de novo.
    if (state.hook.spent) step(state, [], TICK_SECONDS);
    hold(session, target.kind);
  }
}

/** Uma faixa de um lado ao outro da área. */
function lane(session: Session, area: number, z: number, direction: 1 | -1): void {
  const { state } = session;
  const center = dataOf(session.state).areaCenters[area]?.[0] ?? 0;
  const from = center - direction * dataOf(session.state).areaHalfMeters;
  walk(session, from, z);
  equipScrubber(session);
  state.floorTool.wiping = false;
  let done = 0;
  while (done <= 2 * dataOf(session.state).areaHalfMeters) {
    if (isFull(state)) sell(session);
    placeAt(state, from + direction * done, z, direction);
    hold(session, state.floorTool.equipped ? 'clean' : 'pile');
    done += getStats(state.levels).walkMetersPerSecond * TICK_SECONDS;
  }
}

/** O que se puxa nesta área agora. */
function pullable(session: Session, area: number): Target | undefined {
  const { state } = session;
  return state.targets.find((t) => {
    if (t.area !== area || t.piecesLeft === 0 || !canTake(session, t)) return false;
    if (t.kind === 'pile') return t.piecesLeft > t.pieces / 4;
    if (t.kind === 'drain') return drainLeftToClean(state, area) === 0;
    return t.kind === 'big';
  });
}

/** Sobrou solto, mancha ou monte caído: passa em cima de cada um. */
function mopUp(session: Session, area: number): void {
  const { state } = session;
  for (const target of state.targets) {
    if (target.area !== area || target.piecesLeft === 0 || target.kind === 'drain') continue;
    // O monte caído se cata passando o Escovão; o resto pede a ferramenta.
    if (target.kind !== 'pile' && !canTake(session, target)) continue;
    if (isFull(state)) sell(session);
    walk(session, target.x, target.z);
    equipScrubber(session);
    for (let t = 0; t < 8 && target.piecesLeft > 0; t += TICK_SECONDS) {
      placeAt(state, target.x, target.z, 1);
      hold(session, 'clean');
    }
  }
}

function collectRares(session: Session, area: number): void {
  const { state } = session;
  for (const item of getVisibleRareItems(state)) {
    const hideout = item.target;
    if (hideout.area !== area) continue;
    walk(session, hideout.x, hideout.z);
    standAtTarget(state, hideout);
    hold(session, 'pile');
  }
}

/** Quanto de lodo falta na área, de 0 a 1. */
const sludgeLeft = (state: GameState, area: number): number =>
  (state.sludge.left[area] ?? 0) / Math.max(1, state.sludge.total[area] ?? 1);

interface Sweep {
  area: number;
  /** A próxima faixa, a partir do centro da área. */
  z: number;
  direction: 1 | -1;
  /** O lodo que faltava no começo da volta. */
  before: number;
  dirty: boolean;
}

function nextLane(session: Session, sweep: Sweep): void {
  const { state } = session;
  const center = dataOf(session.state).areaCenters[sweep.area]?.[1] ?? 0;
  lane(session, sweep.area, center + sweep.z, sweep.direction);
  sweep.direction = sweep.direction === 1 ? -1 : 1;
  sweep.z += getFloorTool(state).widthMeters * LANE_OVERLAP;
  if (sweep.z <= dataOf(session.state).areaHalfMeters) return;
  // Fim de uma volta: se ela quase não tirou nada, o resto não sai por faixas.
  const left = sludgeLeft(state, sweep.area);
  sweep.dirty = left > DONE_SHARE && sweep.before - left > DONE_SHARE;
  sweep.before = left;
  sweep.z = -dataOf(session.state).areaHalfMeters;
}

/** O que as faixas não alcançam: vai até uma casa suja e esfrega ali. */
function spotClean(session: Session, area: number): void {
  const { state } = session;
  const zones = state.sludge.zones;
  const k = state.sludge.cells.findIndex((value, index) => value > 0 && zones[index] === area);
  if (k < 0) return;
  const x = cellX(k % SLUDGE.gridSize);
  const z = cellZ(Math.floor(k / SLUDGE.gridSize));
  walk(session, x, z);
  equipScrubber(session);
  state.floorTool.wiping = false;
  for (let t = 0; t < 3 && (state.sludge.cells[k] ?? 0) > 0; t += TICK_SECONDS) {
    if (isFull(state)) sell(session);
    placeAt(state, x, z, 1);
    hold(session, state.floorTool.equipped ? 'clean' : 'pile');
  }
}

/** Esfrega o lodo que sobrou num círculo em volta de um conserto. */
function scrubSludgeAround(session: Session, cx: number, cz: number): void {
  const { state } = session;
  const step = REPAIR.cleanRadiusMeters / 2;
  for (let dx = -REPAIR.cleanRadiusMeters; dx <= REPAIR.cleanRadiusMeters; dx += step) {
    for (let dz = -REPAIR.cleanRadiusMeters; dz <= REPAIR.cleanRadiusMeters; dz += step) {
      const x = cx + dx;
      const z = cz + dz;
      if (!hasSludgeAt(state.sludge, x, z)) continue;
      walk(session, x, z);
      equipScrubber(session);
      state.floorTool.wiping = false;
      for (let t = 0; t < 3 && hasSludgeAt(state.sludge, x, z); t += TICK_SECONDS) {
        placeAt(state, x, z, 1);
        hold(session, 'clean');
      }
    }
  }
}

/**
 * Barracas e plantas só se consertam com tudo limpo em volta. A área "pronta" deixa até 1% de
 * sujeira, então o robô limpa o que sobrou perto de cada conserto antes de pagar por ele.
 */
function cleanAroundRepairs(session: Session): void {
  const { state } = session;
  for (const [index, rules] of dataOf(state).repairs.entries()) {
    for (let tries = 0; tries < 40 && repairStage(state, index) === 'dirty'; tries++) {
      const left = state.targets.find(
        (t) =>
          t.piecesLeft > 0 &&
          t.kind !== 'loose' &&
          Math.hypot(t.x - rules.x, t.z - rules.z) <= REPAIR.cleanRadiusMeters + 0.6,
      );
      if (left && left.kind !== 'drain') {
        pull(session, left);
        mopUp(session, left.area);
        continue;
      }
      scrubSludgeAround(session, rules.x, rules.z);
    }
  }
}

/** Nesta área sobra o que pede ferramenta ainda não comprada: volta depois. */
function waitingForTool(session: Session, area: number): boolean {
  return session.state.targets.some(
    (t) => t.area === area && t.piecesLeft > 0 && !canTake(session, t),
  );
}

/** Faixas e montes alternados, até a área ficar pronta: sem alvo, sem raro e sem lodo. */
function playArea(session: Session, area: number): void {
  const { state, run } = session;
  session.area = area;
  const sweep: Sweep = {
    area,
    z: -dataOf(session.state).areaHalfMeters,
    direction: 1,
    before: sludgeLeft(state, area),
    dirty: true,
  };
  while (!state.areas[area]?.done && run.totalSeconds < LIMIT_SECONDS) {
    for (let i = 0; i < LANES_BETWEEN_PULLS && sweep.dirty; i++) nextLane(session, sweep);
    const target = pullable(session, area);
    if (target) pull(session, target);
    collectRares(session, area);
    if (target || sweep.dirty) continue;
    mopUp(session, area);
    spotClean(session, area);
    if (waitingForTool(session, area)) break;
  }
  sell(session);
}

/** Avisa quem quer guardar a partida no caminho: quantas áreas prontas, ou a região que abriu. */
export type Watch = (moment: string, state: GameState) => void;

export function playGame(
  choose: Strategy,
  seed = 1,
  route: Route = 'easy',
  revive = false,
  /** Deixa a partida começar já avançada, para medir um ponto dela. */
  prepare?: (state: GameState) => void,
  toolOrder?: readonly GariToolId[],
  watch?: Watch,
): Run {
  const state = createInitialState(seed);
  prepare?.(state);
  const run: Run = {
    totalSeconds: 0,
    areaEndSeconds: [],
    purchaseSeconds: [],
    newsSeconds: [],
    newsCount: 0,
    paidSeconds: [],
    paidCount: 0,
    activitySeconds: {},
    areaSeconds: [],
    sludgeMoney: 0,
    revivalSpent: 0,
    purchaseSpent: 0,
    longestStreakSeconds: 0,
    state,
  };
  const session: Session = {
    state,
    run,
    choose,
    streak: { name: '', seconds: 0 },
    area: 0,
    revive,
    revivalSpent: { value: 0 },
    cart: false,
    toolOrder,
  };
  // Área que espera ferramenta fica para a volta seguinte.
  const order = areaOrder(route, seed);
  while (order.some((area) => !state.areas[area]?.done) && run.totalSeconds < LIMIT_SECONDS) {
    for (const area of order) {
      if (state.areas[area]?.done) continue;
      playArea(session, area);
      watch?.(`praça ${state.areas.filter((item) => item.done).length}`, state);
    }
  }
  while (state.finale.stage !== 'done' && run.totalSeconds < LIMIT_SECONDS) {
    standAtPlug(state);
    hold(session, 'finale');
  }
  run.revivalSpent = session.revivalSpent.value;
  return run;
}

/**
 * A feira sozinha (tópico 186): a praça já está limpa e a feira aberta, e o robô limpa as 6 áreas
 * dela, vendendo nas caçambas dela. Serve para ver que a região se limpa inteira.
 */
export function playMarket(
  choose: Strategy,
  seed = 1,
  withCart = true,
  region: 'market' | 'park' = 'market',
  prepare?: (state: GameState) => void,
): Run {
  const state = createInitialState(seed);
  for (const area of state.areas) area.done = true;
  state.regionsOpen = ['market', 'park'];
  state.regionProgress.market = 6;
  state.money = 6000;
  enterRegion(state, region);
  prepare?.(state);
  const run: Run = {
    totalSeconds: 0,
    areaEndSeconds: [],
    purchaseSeconds: [],
    newsSeconds: [],
    newsCount: 0,
    paidSeconds: [],
    paidCount: 0,
    activitySeconds: {},
    areaSeconds: [],
    sludgeMoney: 0,
    revivalSpent: 0,
    purchaseSpent: 0,
    longestStreakSeconds: 0,
    state,
  };
  const session: Session = {
    state,
    run,
    choose,
    streak: { name: '', seconds: 0 },
    area: 0,
    revive: false,
    revivalSpent: { value: 0 },
    cart: withCart,
  };
  parkCartAtPlayer(state);
  for (const area of state.areas.keys()) playArea(session, area);
  return run;
}

/**
 * A cidade inteira (tópico 197): a praça, depois a feira e o parque na mesma partida, com o mesmo
 * dinheiro e as mesmas melhorias. Devolve também em que momento cada região abriu e fechou.
 */
export function playCity(
  choose: Strategy,
  seed = 1,
  revive = false,
  toolOrder?: readonly GariToolId[],
  watch?: Watch,
): Run & { marks: string[] } {
  const run = playGame(choose, seed, 'easy', revive, undefined, toolOrder, watch);
  const { state } = run;
  const marks = [`praça ${Math.round(run.totalSeconds)}`];
  const session: Session = {
    state,
    run,
    choose,
    streak: { name: '', seconds: 0 },
    area: 0,
    revive,
    revivalSpent: { value: 0 },
    cart: true,
    toolOrder,
  };
  for (const id of ['market', 'park'] as const) {
    enterRegion(state, 'plaza');
    if (!openRegion(state, id, [])) {
      marks.push(`${id} não abriu: ${gateStage(state, id)}, $${Math.round(state.money)}`);
      break;
    }
    marks.push(`${id} abriu ${Math.round(run.totalSeconds)}`);
    enterRegion(state, id);
    parkCartAtPlayer(state);
    watch?.(`${id} aberta`, state);
    for (const area of state.areas.keys()) playArea(session, area);
    if (revive) cleanAroundRepairs(session);
    if (revive)
      reviveAll({
        state,
        spend: (what, seconds) => spend(session, what, seconds),
        revivalSpent: session.revivalSpent,
      });
    marks.push(`${id} limpa ${Math.round(run.totalSeconds)}`);
  }
  if (revive) finishRevival(session);
  enterRegion(state, 'plaza');
  settleCity(state, []);
  marks.push(`encerrou ${state.finished}`);
  return { ...run, marks };
}

/** A última volta: o que ficou para trás em cada região, com o dinheiro que a partida juntou. */
function finishRevival(session: Session): void {
  const { state } = session;
  for (const id of ['plaza', 'market', 'park'] as const) {
    enterRegion(state, id);
    if (state.region !== id) continue;
    tryEverythingAgain();
    cleanAroundRepairs(session);
    reviveAll({
      state,
      spend: (what, seconds) => spend(session, what, seconds),
      revivalSpent: session.revivalSpent,
    });
  }
}

const longestGap = (times: number[]): number => {
  const moments = [0, ...times];
  return Math.max(0, ...moments.slice(1).map((time, index) => time - (moments[index] ?? 0)));
};

/** A maior espera entre duas compras. */
export const getLongestWait = (run: Run): number => longestGap(run.paidSeconds);

/** O maior tempo sem nada novo. */
export const getLongestDull = (run: Run): number => longestGap(run.newsSeconds);
