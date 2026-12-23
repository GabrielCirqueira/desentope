import { describe, expect, it } from 'vitest';
import { INTERACTIONS } from '../../src/config/interactions';
import { getBackpackCount } from '../../src/sim/backpack';
import { getActiveHint } from '../../src/sim/hints';
import { getNearbyInteraction } from '../../src/sim/interactions';
import { sellAll } from '../../src/sim/selling';
import { createInitialState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { readNodes } from '../helpers/glb';
import { standAtDumpster, standAtPile } from '../helpers/stand';

const loaded = () => {
  const state = createInitialState(1);
  state.backpack[0] = 7;
  return state;
};

describe('coleta e loja', () => {
  // Encaixes da calçada da praça antiga. Trocam de lugar quando as regras ganharem o mapa novo.
  const OLD_SLOTS = { dumpster: 'slot-dumpster', shop: 'slot-shop', shelf: 'slot-shelf' } as const;

  it.each(['dumpster', 'shop', 'shelf'] as const)('o ponto de %s é o stand do modelo', (name) => {
    const slot = readNodes('sidewalk').find((node) => node.name === OLD_SLOTS[name])?.translation;
    const stand = readNodes(name).find((node) => node.name.startsWith('stand'))?.translation;
    // O modelo está girado meia volta: o deslocamento local troca de sinal.
    expect(INTERACTIONS[name].x).toBeCloseTo((slot?.[0] ?? 0) - (stand?.[0] ?? 0));
    expect(INTERACTIONS[name].z).toBeCloseTo((slot?.[2] ?? 0) - (stand?.[2] ?? 0));
  });

  it('longe não vende', () => {
    const state = standAtPile(loaded());
    expect(getNearbyInteraction(state)).toBeNull();
    expect(step(state, [{ type: 'sell' }], 0)).toEqual([]);
    expect(getBackpackCount(state)).toBe(7);
  });

  it('mochila vazia não vende', () => {
    expect(step(standAtDumpster(createInitialState(1)), [{ type: 'sell' }], 0)).toEqual([]);
  });

  it('paga o mesmo que sellAll, uma vez só', () => {
    const expected = loaded();
    sellAll(expected, []);
    const state = standAtDumpster(loaded());
    expect(getNearbyInteraction(state)).toBe('dumpster');
    step(state, [{ type: 'sell' }, { type: 'sell' }], 0);
    step(state, [{ type: 'sell' }], 0);
    expect(state.money).toBe(expected.money);
  });
});

describe('coleção', () => {
  it('a dica aparece no primeiro raro e some depois de abrir a tela', () => {
    const state = createInitialState(1);
    Object.assign(state.done, { pull: true, sell: true, buy: true });
    expect(getActiveHint(state)).toBeNull();
    state.raresFound = ['clover'];
    expect(getActiveHint(state)).toBe('collection');
    step(state, [{ type: 'openCollection' }], 0);
    expect(getActiveHint(state)).toBeNull();
  });
});
