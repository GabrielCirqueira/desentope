// O mapa da praça: peças do kit (docs/referencia/kit-modular.md) com posição e giro.
// O JSON é gerado por art/geradores/mapas/layout.py e entra aqui como dado de fora: é conferido antes de usar.

import { MODELS, type ModelName } from '#configuracao/cena/modelos';
import plazaBaseJson from './mapas/plaza-base.json';

export interface LayoutItem {
  model: ModelName;
  /** Metros, em coordenadas do jogo: Y para cima. */
  position: readonly [number, number, number];
  /** Radianos, em volta de Y. */
  rotationY: number;
}

export interface Layout {
  gridMeters: number;
  /** Altura da água no começo: na altura do joelho. */
  waterMeters: number;
  /** Uma letra por casa da grade (ver docs/referencia/kit-modular.md). */
  map: readonly string[];
  items: readonly LayoutItem[];
}

/**
 * Modelos com partes que se mexem ou que outras partes do jogo procuram pelo nome
 * (`dumpster`, `shelf`, `drain`): não entram no agrupamento por instância.
 */
export const UNGROUPED_MODELS: readonly ModelName[] = [
  'dumpster',
  'shelf',
  'drain',
  'drain-small',
  'vacuum-truck',
];

/** O mapa é agrupado em blocos deste tamanho, para a câmera descartar o que está atrás dela. */
export const LAYOUT_BLOCK_METERS = 14;

const MODEL_BY_PATH = new Map(
  MODELS.map((entry) => [entry.path.replace(/\.glb$/, ''), entry.name]),
);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function parseItem(raw: unknown, index: number): LayoutItem {
  if (!isRecord(raw)) throw new Error(`Peça ${index} do mapa não é um objeto`);
  const model = typeof raw.model === 'string' ? MODEL_BY_PATH.get(raw.model) : undefined;
  if (!model) throw new Error(`Peça ${index} do mapa cita um modelo sem registro: ${raw.model}`);
  const { position, rotationY } = raw;
  if (!Array.isArray(position) || position.length !== 3 || !position.every(Number.isFinite)) {
    throw new Error(`Peça ${index} do mapa (${model}) tem posição inválida`);
  }
  if (typeof rotationY !== 'number' || !Number.isFinite(rotationY)) {
    throw new Error(`Peça ${index} do mapa (${model}) tem giro inválido`);
  }
  const [x = 0, y = 0, z = 0] = position as number[];
  return { model, position: [x, y, z], rotationY };
}

export function parseLayout(raw: unknown): Layout {
  if (!isRecord(raw)) throw new Error('O mapa da praça não é um objeto');
  const { gridMeters, waterMeters, map, items } = raw;
  if (typeof gridMeters !== 'number' || typeof waterMeters !== 'number') {
    throw new Error('O mapa da praça não tem gridMeters e waterMeters');
  }
  if (!Array.isArray(map) || !map.every((row) => typeof row === 'string')) {
    throw new Error('O mapa da praça não tem o desenho em letras');
  }
  if (!Array.isArray(items)) throw new Error('O mapa da praça não tem a lista de peças');
  return { gridMeters, waterMeters, map: map as string[], items: items.map(parseItem) };
}

/** O nome do modelo a partir do caminho dele no arquivo do mapa (`props/stall-fruit`). */
export const modelOfPath = (path: string): ModelName | undefined => MODEL_BY_PATH.get(path);

export const PLAZA_BASE: Layout = parseLayout(plazaBaseJson);

/** Os modelos que o mapa pede, sem repetir: é o que a abertura precisa carregar. */
export function getLayoutModels(layout: Layout): ModelName[] {
  return [...new Set(layout.items.map((item) => item.model))];
}

export interface LowArea {
  centerX: number;
  centerZ: number;
  widthMeters: number;
  depthMeters: number;
}

/** Letras do mapa que não são piso baixo: calçada, árvore, rua e vazio. */
const NOT_LOW = '#TRr ';

/** A parte baixa da praça, onde a água fica: o retângulo que cobre as casas de piso. */
export function getLowArea(layout: Layout): LowArea {
  const columns = Math.max(...layout.map.map((row) => row.length));
  const rows = layout.map.length;
  let [minI, maxI, minJ, maxJ] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [j, row] of layout.map.entries()) {
    for (const [i, letter] of [...row].entries()) {
      if (NOT_LOW.includes(letter)) continue;
      [minI, maxI, minJ, maxJ] = [
        Math.min(minI, i),
        Math.max(maxI, i),
        Math.min(minJ, j),
        Math.max(maxJ, j),
      ];
    }
  }
  const grid = layout.gridMeters;
  return {
    centerX: ((minI + maxI) / 2 - (columns - 1) / 2) * grid,
    centerZ: ((minJ + maxJ) / 2 - (rows - 1) / 2) * grid,
    widthMeters: (maxI - minI + 1) * grid,
    depthMeters: (maxJ - minJ + 1) * grid,
  };
}
