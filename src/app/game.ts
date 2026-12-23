import { createInputState, type InputState } from '../input/input-state';
import type { Action } from '../sim/actions';
import type { GameEvent } from '../sim/events';
import { createInitialState, type GameState } from '../sim/state';
import { step } from '../sim/step';
import { createEventBus, type EventBus } from './event-bus';

export interface Game {
  readonly state: GameState;
  readonly bus: EventBus;
  /** Última leitura da entrada. */
  readonly input: InputState;
  /** A ação vale no próximo passo. */
  dispatch(action: Action): void;
  step(dtSeconds: number): void;
}

export function createGame(seed: number, readInput?: (out: InputState) => void): Game {
  const input = createInputState();
  const state = createInitialState(seed);
  const bus = createEventBus();
  const actions: Action[] = [];
  const events: GameEvent[] = [];

  return {
    state,
    bus,
    input,
    dispatch(action) {
      actions.push(action);
    },
    step(dtSeconds) {
      readInput?.(input);
      if (input.pull) actions.push({ type: 'pull' });
      step(state, actions, dtSeconds, events);
      actions.length = 0;
      bus.publish(events);
    },
  };
}
