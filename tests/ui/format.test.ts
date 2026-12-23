import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../src/sim/state';
import { getCardModel } from '../../src/ui/components/upgrade-card-model';
import { formatCount, formatMoney, formatTime } from '../../src/ui/format';

describe('dinheiro curto', () => {
  it.each([
    [0, '0'],
    [950, '950'],
    [1_000, '1 mil'],
    [1_299, '1,2 mil'],
    [999_999, '999,9 mil'],
    [3_400_000, '3,4 mi'],
    [2_000_000_000, '2 bi'],
  ])('%s vira %s', (value, text) => {
    expect(formatMoney(value)).toBe(text);
  });
});

describe('cartão da loja', () => {
  const state = createInitialState(1);

  it('dá para comprar', () => {
    const card = getCardModel({ ...state, money: 19 }, 'backpack');
    expect(card).toEqual({
      status: 'available',
      level: 'Nível 0 de 15',
      effect: 'Cabem 10 → 13 peças',
      action: 'Comprar por 19',
    });
  });

  it('falta dinheiro, com o quanto falta', () => {
    const card = getCardModel({ ...state, money: 4 }, 'backpack');
    expect(card.status).toBe('expensive');
    expect(card.action).toBe('Faltam 15');
  });

  it('nível máximo', () => {
    const maxed = { ...state, money: 0, levels: { ...state.levels, boots: 5 } };
    expect(getCardModel(maxed, 'boots')).toMatchObject({
      status: 'maxed',
      action: 'Nível máximo',
    });
  });
});

describe('contagem e tempo', () => {
  it('usa ponto de milhar e horas só quando passa de uma', () => {
    expect(formatCount(10_000)).toBe('10.000');
    expect(formatCount(500)).toBe('500');
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(6_799)).toBe('1:53:19');
  });
});
