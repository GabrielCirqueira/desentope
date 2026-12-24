import { createInputState, type InputState } from '../input/input-state';
import type { Action } from '../sim/actions';
import type { GameEvent } from '../sim/events';
import { getNearbyInteraction } from '../sim/interactions';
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
  /** Executa na hora, sem o tempo andar: compra feita com o jogo pausado. */
  perform(action: Action): void;
  /** Troca a partida no mesmo objeto, para quem já olha o estado continuar olhando. */
  load(state: GameState): void;
  step(dtSeconds: number): void;
  /** Vende sozinho ao chegar perto da caçamba com a mochila cheia de algo. */
  setSellOnArrival(on: boolean): void;
  /** Um clique liga a limpeza e outro desliga, em vez de segurar. */
  setToggleClean(on: boolean): void;
}

function pushInput(
  { move, look, pull, sweep, run, crouch, jump }: InputState,
  actions: Action[],
): void {
  if (look.x !== 0 || look.y !== 0) actions.push({ type: 'look', x: look.x, y: look.y });
  if (move.x !== 0 || move.y !== 0) {
    actions.push({ type: 'move', x: move.x, y: move.y, run, crouch });
  } else if (crouch) {
    actions.push({ type: 'move', x: 0, y: 0, run: false, crouch });
  }
  if (jump) actions.push({ type: 'jump' });
  if (pull) actions.push({ type: 'use' });
  if (sweep) actions.push({ type: 'sweep' });
}

export function createGame(seed: number, readInput?: (out: InputState) => void): Game {
  const input = createInputState();
  const state = createInitialState(seed);
  const bus = createEventBus();
  const actions: Action[] = [];
  const events: GameEvent[] = [];
  let sellOnArrival = false;
  let wasNearDumpster = false;
  let toggleClean = false;
  let latched = false;
  let wasPulling = false;
  /** No modo de ligar e desligar, o botão vale pelo clique, não por ficar segurado. */
  const applyToggle = (): void => {
    const pressed = input.pull && !wasPulling;
    wasPulling = input.pull;
    if (!toggleClean) return;
    if (pressed) latched = !latched;
    input.pull = latched;
  };

  return {
    state,
    bus,
    input,
    dispatch(action) {
      actions.push(action);
    },
    perform(action) {
      step(state, [action], 0, events);
      bus.publish(events);
    },
    load(next) {
      actions.length = 0;
      Object.assign(state, next);
    },
    setSellOnArrival(on) {
      sellOnArrival = on;
    },
    setToggleClean(on) {
      toggleClean = on;
      latched = false;
    },
    step(dtSeconds) {
      readInput?.(input);
      applyToggle();
      pushInput(input, actions);
      const near = getNearbyInteraction(state) === 'dumpster';
      const arrived = near && !wasNearDumpster && sellOnArrival;
      wasNearDumpster = near;
      if ((input.interact && near) || arrived) actions.push({ type: 'sell' });
      if (input.interact && state.finale.stage === 'draining') actions.push({ type: 'skipFinale' });
      step(state, actions, dtSeconds, events);
      actions.length = 0;
      bus.publish(events);
    },
  };
}
