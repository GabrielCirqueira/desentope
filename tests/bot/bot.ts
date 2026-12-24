import { LAYERS } from '../../src/config/layers';
import { TIMING } from '../../src/config/timing';
import type { Action } from '../../src/sim/actions';
import { getBackpackCount } from '../../src/sim/backpack';
import type { GameEvent } from '../../src/sim/events';
import { getRareHideout, getVisibleRares } from '../../src/sim/rares';
import { createInitialState, type GameState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { step } from '../../src/sim/step';
import type { Target } from '../../src/sim/targets';
import { getPlazaWaterMeters } from '../../src/sim/water';
import { standAtDumpster, standAtPlug, standAtTarget } from '../helpers/stand';
import { createRouter, type Route } from './routes';
import type { Strategy } from './strategies';

export interface Run {
  totalSeconds: number;
  /** Momento em que cada camada acabou. */
  layerEndSeconds: number[];
  purchaseSeconds: number[];
  /** Segundos gastos em cada tipo de alvo (e em andar, e em nada). */
  activitySeconds: Record<string, number>;
  /** O mesmo, a cada 10 minutos de partida. */
  windows: Array<Record<string, number>>;
  state: GameState;
}

const USE: readonly Action[] = [{ type: 'use' }];
const SELL: readonly Action[] = [{ type: 'sell' }];
/** Mirar num alvo novo leva este tempo. */
const AIM_SECONDS = 0.4;
const WINDOW_SECONDS = 10 * 60;
/** Em água funda (acima de 20 cm) a pessoa anda mais devagar. */
const SLOW_WATER_FACTOR = 0.8;
const SLOW_WATER_METERS = 0.2;

interface Session {
  state: GameState;
  run: Run;
  events: GameEvent[];
  pick: (state: GameState, skip: ReadonlySet<number>) => Target | null;
  /** O alvo em que a pessoa estava, para só contar mira e caminhada ao trocar. */
  last: number;
}

const targetsLeft = (state: GameState): number =>
  state.targets.reduce((total, target) => total + target.piecesLeft, 0);

/** Soma o tempo na atividade, no total e na janela de 10 minutos em que cai. */
function spend(run: Run, activity: string, seconds: number): void {
  run.activitySeconds[activity] = (run.activitySeconds[activity] ?? 0) + seconds;
  const index = Math.floor(run.totalSeconds / WINDOW_SECONDS);
  while (run.windows.length <= index) run.windows.push({});
  const window = run.windows[index];
  if (window) window[activity] = (window[activity] ?? 0) + seconds;
  run.totalSeconds += seconds;
}

/** O esconderijo de um raro já à vista, se houver. */
function nextRare(state: GameState): Target | undefined {
  const id = getVisibleRares(state)[0];
  return id ? getRareHideout(state, id) : undefined;
}

/** Andar até o alvo novo (correndo) e mirar nele. Quem fica no mesmo alvo não gasta nada. */
function approach(session: Session, target: Target): void {
  const { state, run, events } = session;
  if (session.last === target.index) return;
  const { runMetersPerSecond, reachMeters } = getStats(state.levels);
  const slow = getPlazaWaterMeters(state) > SLOW_WATER_METERS ? SLOW_WATER_FACTOR : 1;
  // Com Alcance, só anda até o alvo ficar ao alcance do braço.
  const distance = Math.hypot(target.x - state.player.x, target.z + 1.2 - state.player.z);
  const meters = Math.max(0, distance - reachMeters);
  const seconds = meters / (runMetersPerSecond * slow) + AIM_SECONDS;
  spend(run, 'walk', seconds);
  step(state, [], seconds, events);
  session.last = target.index;
}

/** Dá um uso e diz se rendeu algo; anota o fim de cada camada. */
function useAndWatch({ state, run, events }: Session, wait: number): boolean {
  let progress = false;
  for (const event of step(state, USE, wait, events)) {
    if (event.type === 'layerCleared') run.layerEndSeconds.push(run.totalSeconds);
    const worked = event.type === 'targetHit' || event.type === 'pieceTaken';
    if (worked || event.type === 'rareCollected') progress = true;
  }
  return progress;
}

/** Um uso no ritmo da Velocidade. Falso se não há mais o que usar agora. */
function useOnce(session: Session, skip: Set<number>): boolean {
  const { state, run } = session;
  const finale = state.finale.stage !== 'none';
  // Um raro à vista vem primeiro: o mesmo clique o recolhe, e a área não termina sem ele.
  // No fim, o tampão sai segurando o botão, sem mirar nada.
  const target = finale ? null : (nextRare(state) ?? session.pick(state, skip));
  if (!target && !finale) return false;
  if (target) {
    approach(session, target);
    standAtTarget(state, target);
  } else standAtPlug(state);
  // Avança direto até o próximo uso, em vez de 60 passos por segundo.
  // No final não há ritmo de puxada: o tempo anda em passos, senão a cena nunca avança.
  const wait = finale ? TIMING.stepSeconds : Math.max(state.pullCooldownSeconds, 0);
  spend(run, target?.kind ?? 'finale', wait);
  const progress = useAndWatch(session, wait);
  // Um alvo que não rendeu nada (fraco demais, ou outro tomou a mira) fica de fora desta rodada.
  if (target && !progress) skip.add(target.index);
  return true;
}

/** Usa alvos, um depois do outro, até a mochila encher ou não haver o que usar. */
function fillBackpack(session: Session): void {
  const { state } = session;
  const { capacity } = getStats(state.levels);
  const skip = new Set<number>();
  while (!state.finished && getBackpackCount(state) < capacity) {
    if (!useOnce(session, skip)) return;
  }
}

function visitStations(session: Session, choose: Strategy): void {
  const { state, run, events } = session;
  const { tripSeconds } = getStats(state.levels);
  spend(run, 'trip', tripSeconds);
  step(state, [], tripSeconds, events);
  standAtDumpster(state);
  session.last = -1;
  step(state, SELL, 0, events);
  for (let upgrade = choose(state); upgrade; upgrade = choose(state)) {
    step(state, [{ type: 'buyUpgrade', upgrade }], 0, events);
    run.purchaseSeconds.push(run.totalSeconds);
  }
}

export function playGame(
  choose: Strategy,
  layerCount: number = LAYERS.length,
  seed = 1,
  route: Route = 'easy',
): Run {
  const session: Session = {
    state: createInitialState(seed, layerCount),
    run: {
      totalSeconds: 0,
      layerEndSeconds: [],
      purchaseSeconds: [],
      activitySeconds: {},
      windows: [],
    } as unknown as Run,
    events: [],
    pick: () => null,
    last: -1,
  };
  const { run } = session;
  session.pick = createRouter(
    route,
    seed,
    () => run.windows[Math.floor(run.totalSeconds / WINDOW_SECONDS)] ?? {},
  );
  while (!session.state.finished) {
    const before = targetsLeft(session.state) + session.run.purchaseSeconds.length;
    fillBackpack(session);
    if (!session.state.finished) visitStations(session, choose);
    const after = targetsLeft(session.state) + session.run.purchaseSeconds.length;
    // Sem alvo para usar e sem compra possível (quem não compra nada), o robô pararia de andar:
    // devolve até onde chegou, em vez de girar para sempre.
    if (after === before) break;
  }
  session.run.state = session.state;
  return session.run;
}

export function getLongestWait(run: Run): number {
  const moments = [0, ...run.purchaseSeconds];
  return Math.max(0, ...moments.slice(1).map((time, index) => time - (moments[index] ?? 0)));
}
