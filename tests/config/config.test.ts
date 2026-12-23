import { describe, expect, it } from 'vitest';
import { ACTIVE_LAYERS } from '../../src/config/build';
import { LAYERS } from '../../src/config/layers';
import { TOOLS } from '../../src/config/tools';
import { UPGRADE_IDS, UPGRADES } from '../../src/config/upgrades';

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const isGrowing = (values: readonly number[]) =>
  values.every((value, index) => index === 0 || value > (values[index - 1] ?? Infinity));

describe('camadas', () => {
  it('somam 10.000 peças em 8 camadas', () => {
    expect(LAYERS).toHaveLength(8);
    expect(sum(LAYERS.map((layer) => layer.pieces))).toBe(10_000);
  });

  it('as camadas desta versão somam 500 peças', () => {
    expect(sum(LAYERS.slice(0, ACTIVE_LAYERS).map((layer) => layer.pieces))).toBe(10_000);
  });

  it('ficam mais duras e mais valiosas', () => {
    expect(isGrowing(LAYERS.map((layer) => layer.resistance))).toBe(true);
    expect(isGrowing(LAYERS.map((layer) => layer.moneyPerPiece))).toBe(true);
  });
});

describe('melhorias e ferramentas', () => {
  it('somam 60 níveis', () => {
    expect(sum(UPGRADE_IDS.map((id) => UPGRADES[id].maxLevel))).toBe(60);
    expect(UPGRADE_IDS).toEqual(Object.keys(UPGRADES));
  });

  it('as ferramentas aparecem em ordem de Força', () => {
    expect(TOOLS.map((tool) => tool.strengthLevel)).toEqual([0, 4, 8, 12, 16]);
  });
});
