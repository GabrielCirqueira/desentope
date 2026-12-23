import { LAYERS } from '../../src/config/layers';
import type { Action } from '../../src/sim/actions';
import { getBackpackCount } from '../../src/sim/backpack';
import type { GameEvent } from '../../src/sim/events';
import { createInitialState, type GameState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { step } from '../../src/sim/step';
import { standAtDumpster, standAtPile } from '../helpers/stand';
import type { Strategy } from './strategies';

export interface Run {
  totalSeconds: number;
  /** Momento em que cada camada acabou. */
  layerEndSeconds: number[];
  purchaseSeconds: number[];
  state: GameState;
}

const PULL: readonly Action[] = [{ type: 'pull' }];
const SELL: readonly Action[] = [{ type: 'sell' }];

interface Session {
  state: GameState;
  run: Run;
  events: GameEvent[];
}

function fillBackpack({ state, run, events }: Session): void {
  const { capacity } = getStats(state.levels);
  while (!state.finished && getBackpackCount(state) < capacity) {
    // Avança direto até a próxima puxada, em vez de 60 passos por segundo.
    standAtPile(state);
    const wait = Math.max(state.pullCooldownSeconds, 0);
    run.totalSeconds += wait;
    for (const event of step(state, PULL, wait, events)) {
      if (event.type === 'layerCleared') run.layerEndSeconds.push(run.totalSeconds);
    }
  }
}

function visitStations({ state, run, events }: Session, choose: Strategy): void {
  const { tripSeconds } = getStats(state.levels);
  run.totalSeconds += tripSeconds;
  step(state, [], tripSeconds, events);
  standAtDumpster(state);
  step(state, SELL, 0, events);
  standAtPile(state);
  for (let upgrade = choose(state); upgrade; upgrade = choose(state)) {
    step(state, [{ type: 'buyUpgrade', upgrade }], 0, events);
    run.purchaseSeconds.push(run.totalSeconds);
  }
}

export function playGame(choose: Strategy, layerCount: number = LAYERS.length, seed = 1): Run {
  const session: Session = {
    state: standAtPile(createInitialState(seed, layerCount)),
    run: { totalSeconds: 0, layerEndSeconds: [], purchaseSeconds: [] } as unknown as Run,
    events: [],
  };
  while (!session.state.finished) {
    fillBackpack(session);
    if (!session.state.finished) visitStations(session, choose);
  }
  session.run.state = session.state;
  return session.run;
}

export function getLongestWait(run: Run): number {
  const moments = [0, ...run.purchaseSeconds];
  return Math.max(0, ...moments.slice(1).map((time, index) => time - (moments[index] ?? 0)));
}
