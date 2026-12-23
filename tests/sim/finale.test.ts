import { describe, expect, it } from 'vitest';
import { FINALE } from '../../src/config/finale';
import { LAYERS } from '../../src/config/layers';
import { RARES } from '../../src/config/rares';
import type { Action } from '../../src/sim/actions';
import type { GameEvent } from '../../src/sim/events';
import { restoreState, takeSnapshot } from '../../src/sim/snapshot';
import { createInitialState, type GameState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { getWaterLevel } from '../../src/sim/water';
import { standAtPile } from '../helpers/stand';

const PULL: Action[] = [{ type: 'pull' }];

/** Partida na última peça da última camada, com os raros já pegos. */
function atLastPiece(): GameState {
  const state = standAtPile(createInitialState(1, LAYERS.length));
  state.raresFound = RARES.map((rare) => rare.id);
  state.layerIndex = LAYERS.length - 1;
  state.piecesLeft = 1;
  state.levels.strength = 20;
  return state;
}

function run(state: GameState, seconds: number, actions: Action[] = []): GameEvent[] {
  const events: GameEvent[] = [];
  for (let t = 0; t < seconds; t += 0.1) events.push(...step(state, actions, 0.1));
  return events;
}

const atPlug = () => {
  const state = atLastPiece();
  step(state, PULL, 0.01);
  return state;
};

describe('final', () => {
  it('a última peça deixa o tampão e 25 cm de água', () => {
    const state = atPlug();
    expect(state).toMatchObject({ finished: false, finale: { stage: 'plug' } });
    expect(getWaterLevel(state)).toBeCloseTo(FINALE.waterReserveMeters);
  });

  it('soltar no meio faz o progresso voltar devagar, sem zerar', () => {
    const state = atPlug();
    run(state, 3, PULL);
    const held = state.finale.seconds;
    run(state, 1);
    expect(state.finale.seconds).toBeGreaterThan(0);
    expect(state.finale.seconds).toBeCloseTo(held - FINALE.releaseRate, 1);
  });

  it('segurar 5 segundos solta o tampão e a água escoa até secar', () => {
    const state = atPlug();
    const events = run(state, FINALE.holdSeconds + 0.2, PULL);
    expect(events.map((event) => event.type)).toContain('plugPulled');
    run(state, FINALE.drainSeconds);
    expect(state).toMatchObject({ finished: true, finale: { stage: 'done' } });
    expect(getWaterLevel(state)).toBe(0);
  });

  it('só dá para pular depois de 3 segundos, e leva ao mesmo fim', () => {
    const state = atPlug();
    run(state, FINALE.holdSeconds + 0.2, PULL);
    step(state, [{ type: 'skipFinale' }], 0);
    expect(state.finished).toBe(false);
    run(state, FINALE.skipAfterSeconds);
    step(state, [{ type: 'skipFinale' }], 0);
    expect(state).toMatchObject({ finished: true, finale: { stage: 'done' } });
    expect(getWaterLevel(state)).toBe(0);
  });

  it.each(['plug', 'draining', 'done'] as const)(
    'fechar na etapa %s volta ao começo dela',
    (stage) => {
      const state = atPlug();
      state.finale = { stage, seconds: 2 };
      state.finished = stage === 'done';
      const restored = restoreState(takeSnapshot(state));
      expect(restored.finale).toEqual({ stage, seconds: 0 });
      expect(restored.finished).toBe(stage === 'done');
    },
  );
});
