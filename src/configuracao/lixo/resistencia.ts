import type { ModelName } from '#configuracao/cena/modelos';

// Camadas do entupimento, de cima para baixo. Ver a tabela em docs/referencia/jogo.md.
export interface Layer {
  id: string;
  pieces: number;
  /** Dano necessário para soltar uma peça. */
  resistance: number;
  moneyPerPiece: number;
  /** Nomes dos modelos, como estão no arquivo, sem a extensão. */
  trashModels: readonly ModelName[];
}

export const LAYERS = [
  {
    id: 'leaves',
    pieces: 150,
    resistance: 8,
    moneyPerPiece: 1,
    trashModels: ['leaf-wide', 'leaf-thin', 'twig-leaves'],
  },
  {
    id: 'bags',
    pieces: 350,
    resistance: 14,
    moneyPerPiece: 2,
    trashModels: ['bag-black', 'bag-white', 'bag-torn'],
  },
  {
    id: 'bottles',
    pieces: 700,
    resistance: 26,
    moneyPerPiece: 5,
    trashModels: ['bottle', 'bottle-crushed', 'can', 'jug'],
  },
  {
    id: 'mud',
    pieces: 1100,
    resistance: 47,
    moneyPerPiece: 11,
    trashModels: ['mud-small', 'mud-big', 'mud-slab'],
  },
  {
    id: 'wood',
    pieces: 1500,
    resistance: 84,
    moneyPerPiece: 23,
    trashModels: ['plank', 'crate-broken', 'log'],
  },
  {
    id: 'tires',
    pieces: 1900,
    resistance: 151,
    moneyPerPiece: 52,
    trashModels: ['tire-car', 'tire-motorcycle'],
  },
  {
    id: 'metal',
    pieces: 2100,
    resistance: 272,
    moneyPerPiece: 113,
    trashModels: ['metal-pipe', 'metal-sheet', 'gear', 'hubcap'],
  },
  {
    id: 'concrete',
    pieces: 2200,
    resistance: 490,
    moneyPerPiece: 249,
    trashModels: ['concrete-block', 'concrete-rebar', 'stone'],
  },
] as const satisfies readonly Layer[];

export type LayerId = (typeof LAYERS)[number]['id'];
