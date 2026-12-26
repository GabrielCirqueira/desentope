import { createEventBus, type EventBus } from '#aplicacao/ciclo/canal-de-eventos';
import { createInputState, type InputState } from '#entrada/intencao';
import type { Action } from '#regras/partida/acoes';
import { createInitialState, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { step } from '#regras/partida/passo';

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
  /** Um clique liga a limpeza e outro desliga, em vez de segurar. */
  setDogCompanion(on: boolean): void;
  setToggleClean(on: boolean): void;
}

function pushInput(
  { move, look, pull, run, crouch, jump, interactHeld }: InputState,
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
  if (interactHeld) actions.push({ type: 'sellHold' });
}

const DOG_STAYS: Action = { type: 'dogStays' };

export function createGame(seed: number, readInput?: (out: InputState) => void): Game {
  const input = createInputState();
  const state = createInitialState(seed);
  const bus = createEventBus();
  const actions: Action[] = [];
  const events: GameEvent[] = [];
  let toggleClean = false;
  let dogStays = false;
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
    setDogCompanion(on) {
      dogStays = !on;
    },
    setToggleClean(on) {
      toggleClean = on;
      latched = false;
    },
    step(dtSeconds) {
      readInput?.(input);
      applyToggle();
      pushInput(input, actions);
      if (dogStays) actions.push(DOG_STAYS);
      if (input.interact && state.finale.stage === 'draining') actions.push({ type: 'skipFinale' });
      step(state, actions, dtSeconds, events);
      actions.length = 0;
      bus.publish(events);
    },
  };
}
