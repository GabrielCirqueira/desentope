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
import { nextTarget, standAtDumpster, standAtTarget } from '../helpers/stand';
import type { Strategy } from './strategies';

export interface Run {
  totalSeconds: number;
  /** Momento em que cada camada acabou. */
  layerEndSeconds: number[];
  purchaseSeconds: number[];
  state: GameState;
}

const USE: readonly Action[] = [{ type: 'use' }];
const SELL: readonly Action[] = [{ type: 'sell' }];

interface Session {
  state: GameState;
  run: Run;
  events: GameEvent[];
}

const targetsLeft = (state: GameState): number =>
  state.targets.reduce((total, target) => total + target.piecesLeft, 0);

/** O esconderijo de um raro já à vista, se houver. */
function nextRare(state: GameState): Target | undefined {
  const id = getVisibleRares(state)[0];
  return id ? getRareHideout(state, id) : undefined;
}

/** Um uso no ritmo da Velocidade. Falso se não há mais o que usar agora. */
function useOnce({ state, run, events }: Session, skip: Set<number>): boolean {
  const finale = state.finale.stage !== 'none';
  // No fim, o tampão sai segurando o botão, sem mirar nada.
  // Um raro à vista vem primeiro: o mesmo clique o recolhe, e a área não termina sem ele.
  const target = finale ? null : (nextRare(state) ?? nextTarget(state, skip));
  if (!target && !finale) return false;
  if (target) standAtTarget(state, target);
  // Avança direto até o próximo uso, em vez de 60 passos por segundo.
  // No final não há ritmo de puxada: o tempo anda em passos, senão a cena nunca avança.
  const wait = finale ? TIMING.stepSeconds : Math.max(state.pullCooldownSeconds, 0);
  run.totalSeconds += wait;
  let progress = false;
  for (const event of step(state, USE, wait, events)) {
    if (event.type === 'layerCleared') run.layerEndSeconds.push(run.totalSeconds);
    const worked = event.type === 'targetHit' || event.type === 'pieceTaken';
    if (worked || event.type === 'rareCollected') progress = true;
  }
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

function visitStations({ state, run, events }: Session, choose: Strategy): void {
  const { tripSeconds } = getStats(state.levels);
  run.totalSeconds += tripSeconds;
  step(state, [], tripSeconds, events);
  standAtDumpster(state);
  step(state, SELL, 0, events);
  for (let upgrade = choose(state); upgrade; upgrade = choose(state)) {
    step(state, [{ type: 'buyUpgrade', upgrade }], 0, events);
    run.purchaseSeconds.push(run.totalSeconds);
  }
}

export function playGame(choose: Strategy, layerCount: number = LAYERS.length, seed = 1): Run {
  const session: Session = {
    state: createInitialState(seed, layerCount),
    run: { totalSeconds: 0, layerEndSeconds: [], purchaseSeconds: [] } as unknown as Run,
    events: [],
  };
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
