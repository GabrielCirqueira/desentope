// A lista das conquistas e o que cada uma pede.
import type { TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';

// As 24 conquistas. O código nunca muda depois de publicado: a Steam vai guardá-lo.
export type Condicao =
  | { tipo: 'pieces'; quantidade: number }
  | { tipo: 'layer'; number: number }
  | { tipo: 'tool'; ferramenta: TipoDaFerramentaDoChao }
  | { tipo: 'allRares' }
  | { tipo: 'maxUpgrade' }
  | { tipo: 'fastFinish'; sobEmSegundos: number }
  | { tipo: 'repairs'; quantidade: number }
  | { tipo: 'shops'; quantidade: number }
  | { tipo: 'dog' }
  | { tipo: 'requests'; quantidade: number }
  | { tipo: 'toys'; quantidade: number }
  | { tipo: 'stalls'; quantidade: number }
  | { tipo: 'plants'; quantidade: number }
  | { tipo: 'regionOpen'; regiao: 'market' | 'park' }
  | { tipo: 'cityClean'; perfeito: boolean };

export interface Conquista {
  codigo: string;
  condicao: Condicao;
}

const pecas = <const N extends number>(quantidade: N) => ({
  codigo: `TRASH_${quantidade}` as const,
  condicao: { tipo: 'pieces', quantidade } as const,
});
const area = <const N extends number>(number: N) => ({
  codigo: `LAYER_${number}_CLEARED` as const,
  condicao: { tipo: 'layer', number } as const,
});
const ferramenta = <const Nome extends string>(nome: Nome, tipo: TipoDaFerramentaDoChao) => ({
  codigo: `TOOL_${nome}` as const,
  condicao: { tipo: 'tool', ferramenta: tipo } as const,
});

export const CONQUISTAS = [
  pecas(100),
  pecas(1000),
  pecas(5000),
  pecas(10000),
  area(1),
  area(2),
  area(3),
  area(4),
  area(5),
  area(6),
  area(7),
  area(8),
  ferramenta('BROOM', 'broom'),
  ferramenta('SQUEEGEE', 'squeegee'),
  ferramenta('WASHER', 'washer'),
  ferramenta('MACHINE', 'machine'),
  { codigo: 'ALL_RARES', condicao: { tipo: 'allRares' } },
  { codigo: 'MAX_UPGRADE', condicao: { tipo: 'maxUpgrade' } },
  { codigo: 'FAST_FINISH', condicao: { tipo: 'fastFinish', sobEmSegundos: 7200 } },
  { codigo: 'FIRST_REPAIR', condicao: { tipo: 'repairs', quantidade: 1 } },
  { codigo: 'FIRST_SHOP', condicao: { tipo: 'shops', quantidade: 1 } },
  { codigo: 'ALL_SHOPS', condicao: { tipo: 'shops', quantidade: 8 } },
  { codigo: 'DOG_FOUND', condicao: { tipo: 'dog' } },
  { codigo: 'REQUESTS_20', condicao: { tipo: 'requests', quantidade: 20 } },
  { codigo: 'ALL_TOYS', condicao: { tipo: 'toys', quantidade: 4 } },
  { codigo: 'ALL_STALLS', condicao: { tipo: 'stalls', quantidade: 8 } },
  { codigo: 'PLANTS_18', condicao: { tipo: 'plants', quantidade: 18 } },
  { codigo: 'OPEN_MARKET', condicao: { tipo: 'regionOpen', regiao: 'market' } },
  { codigo: 'OPEN_PARK', condicao: { tipo: 'regionOpen', regiao: 'park' } },
  { codigo: 'CITY_CLEAN', condicao: { tipo: 'cityClean', perfeito: false } },
  { codigo: 'CITY_PERFECT', condicao: { tipo: 'cityClean', perfeito: true } },
] as const satisfies readonly Conquista[];

export type CodigoDaConquista = (typeof CONQUISTAS)[number]['codigo'];
