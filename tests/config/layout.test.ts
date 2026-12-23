import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import {
  getLayoutModels,
  getLowArea,
  LAYOUT_BLOCK_METERS,
  type Layout,
  PLAZA_BASE,
  parseLayout,
} from '../../src/config/layout';
import { MODELS } from '../../src/config/models';
import { groupByBlock } from '../../src/render/layout-view';

const AREA_CELLS = 3;
const registered = new Set(MODELS.map((entry) => entry.name));

/** Casas da grade com a letra pedida: [coluna, linha]. */
function cellsWith(layout: Layout, letter: string): [number, number][] {
  return layout.map.flatMap((row, j) =>
    [...row].flatMap((cell, i): [number, number][] => (cell === letter ? [[i, j]] : [])),
  );
}

describe('mapa da praça', () => {
  it('todo modelo citado existe no registro', () => {
    expect(getLayoutModels(PLAZA_BASE).filter((name) => !registered.has(name))).toEqual([]);
  });

  it('a água começa na altura do joelho', () => {
    expect(PLAZA_BASE.waterMeters).toBeCloseTo(0.45);
  });

  it('tem 8 ralos, cada um no centro de uma área de 12 m, e o bueiro grande no meio', () => {
    const drains = cellsWith(PLAZA_BASE, 'D');
    expect(drains).toHaveLength(8);
    const low = getLowArea(PLAZA_BASE);
    expect([low.widthMeters, low.depthMeters]).toEqual([36, 36]);
    const center = cellsWith(PLAZA_BASE, 'C');
    expect(center).toHaveLength(1);
    // A área baixa é uma grade 3 × 3 de áreas, e o bueiro grande é a do meio.
    // `C` é a casa do meio da área central: a área começa uma casa antes.
    const [[centerColumn = 0, centerRow = 0] = []] = center;
    const first = centerColumn - 1 - AREA_CELLS;
    const top = centerRow - 1 - AREA_CELLS;
    const areas = new Set<string>();
    for (const [i, j] of drains) {
      const column = Math.floor((i - first) / AREA_CELLS);
      const row = Math.floor((j - top) / AREA_CELLS);
      // O ralo é a casa do meio da sua área de 3 × 3.
      expect((i - first) % AREA_CELLS).toBe(1);
      expect((j - top) % AREA_CELLS).toBe(1);
      expect([column, row]).not.toEqual([1, 1]);
      areas.add(`${column},${row}`);
    }
    expect(areas.size).toBe(8);
  });

  it('cada ralo do mapa tem a peça do ralo pequeno em cima da dele', () => {
    const small = PLAZA_BASE.items.filter((item) => item.model === 'drain-small');
    const floors = PLAZA_BASE.items.filter((item) => item.model === 'floor-drain');
    expect(small).toHaveLength(8);
    expect(floors.map((item) => item.position)).toEqual(small.map((item) => item.position));
  });

  it('as 8 áreas somam as 10.000 peças do jogo', () => {
    expect(LAYERS).toHaveLength(8);
    expect(LAYERS.reduce((total, layer) => total + layer.pieces, 0)).toBe(10_000);
  });

  it('agrupa por bloco de 12 m, deixando soltos os modelos com parte móvel', () => {
    const blocks = groupByBlock(PLAZA_BASE.items);
    const grouped = [...blocks.values()].reduce((total, block) => total + block.length, 0);
    const loose = PLAZA_BASE.items.filter((item) =>
      ['dumpster', 'shelf', 'drain', 'drain-small'].includes(item.model),
    );
    expect(grouped + loose.length).toBe(PLAZA_BASE.items.length);
    for (const [key, block] of blocks) {
      const [column = 0, row = 0] = key.split('|').map(Number);
      for (const { position } of block) {
        expect(Math.floor(position[0] / LAYOUT_BLOCK_METERS)).toBe(column);
        expect(Math.floor(position[2] / LAYOUT_BLOCK_METERS)).toBe(row);
      }
    }
    // A praça tem uns 52 × 60 m: bem menos de 40 blocos.
    expect(blocks.size).toBeLessThan(40);
  });

  it('recusa um mapa quebrado em vez de desenhar errado', () => {
    expect(() => parseLayout(null)).toThrow();
    expect(() =>
      parseLayout({ ...PLAZA_BASE, items: [{ model: 'x/y', position: [0, 0, 0], rotationY: 0 }] }),
    ).toThrow(/sem registro/);
    expect(() =>
      parseLayout({
        ...PLAZA_BASE,
        items: [{ model: 'kit/floor-plain', position: [0, 0], rotationY: 0 }],
      }),
    ).toThrow(/posição/);
  });
});
