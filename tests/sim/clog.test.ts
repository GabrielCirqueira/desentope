import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import { TIMING } from '../../src/config/timing';
import { getBackpackCount } from '../../src/sim/backpack';
import { applyPull } from '../../src/sim/clog';
import type { GameEvent } from '../../src/sim/events';
import { createInitialState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { sellAndReturn, standAtPile } from '../helpers/stand';

const [leaves, bags] = LAYERS;

function pull(damage: number, capacity = 1_000, setup = createInitialState(1)) {
  const events: GameEvent[] = [];
  applyPull(setup, { strength: damage, capacity }, events);
  return { state: setup, events };
}

describe('puxar', () => {
  it('dano exato solta uma peça e não sobra nada', () => {
    const { state } = pull(leaves.resistance);
    expect(state.piecesLeft).toBe(leaves.pieces - 1);
    expect(state.damage).toBe(0);
  });

  it('dano menor que a resistência fica guardado', () => {
    const { state, events } = pull(2);
    expect(state.piecesLeft).toBe(leaves.pieces);
    expect(state.damage).toBe(2);
    expect(events).toEqual([{ type: 'pieceHit', layerIndex: 0 }]);
  });

  it('um dano tira várias peças e a sobra fica na próxima', () => {
    const { state } = pull(leaves.resistance * 3 + 5);
    expect(getBackpackCount(state)).toBe(3);
    expect(state.damage).toBe(5);
  });

  it('a sobra atravessa a camada com a resistência da próxima', () => {
    const extra = bags.resistance * 2 + 3;
    // Sem os raros desta camada, ela não segura a passagem.
    const setup = createInitialState(1);
    setup.raresFound = ['clover', 'nest', 'kite'];
    const { state, events } = pull(leaves.resistance * leaves.pieces + extra, 1_000, setup);
    expect(state.layerIndex).toBe(1);
    expect(state.piecesLeft).toBe(bags.pieces - 2);
    expect(state.damage).toBe(3);
    expect(events.map((event) => event.type)).toContain('layerCleared');
  });

  it('mochila cheia descarta a sobra e avisa uma vez só', () => {
    const first = pull(leaves.resistance * 20, 10);
    expect(getBackpackCount(first.state)).toBe(10);
    expect(first.state.damage).toBe(0);
    expect(first.events.filter((event) => event.type === 'backpackFull')).toHaveLength(1);
    expect(pull(100, 10, first.state).events).toEqual([]);
  });

  it('segurar puxa na hora e repete 1,6 vez por segundo', () => {
    const state = standAtPile(createInitialState(1));
    let pulls = 0;
    for (let i = 0; i < 600; i++) {
      pulls += step(state, [{ type: 'pull' }], TIMING.stepSeconds).length > 0 ? 1 : 0;
    }
    // Uma imediata e mais 16 intervalos de 0,625 s em 10 s.
    expect(pulls).toBe(17);
  });

  it('limpa as camadas só chamando step e marca o fim', () => {
    const state = standAtPile(createInitialState(1, 2));
    for (let i = 0; i < 1_000_000 && !state.finished; i++) {
      step(state, [{ type: 'pull' }], TIMING.stepSeconds);
      if (getBackpackCount(state) >= 10) sellAndReturn(state);
    }
    expect(state.finished).toBe(true);
    expect(state.layerIndex).toBe(1);
    expect(state.piecesLeft).toBe(0);
  });
});
