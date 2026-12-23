import type { ModelName } from './models';

// Camadas do entupimento, de cima para baixo. Ver a tabela em docs/jogo.md.
export interface Layer {
  id: string;
  pieces: number;
  /** Dano necessário para soltar uma peça. */
  resistance: number;
  moneyPerPiece: number;
  /** Nomes dos modelos, como estão no arquivo, sem a extensão. */
  blockModel: ModelName;
  trashModels: readonly ModelName[];
}

export const LAYERS = [
  {
    id: 'leaves',
    pieces: 150,
    resistance: 8,
    moneyPerPiece: 1,
    blockModel: 'layer-1-leaves',
    trashModels: ['leaf-wide', 'leaf-thin', 'twig-leaves'],
  },
  {
    id: 'bags',
    pieces: 350,
    resistance: 14,
    moneyPerPiece: 2,
    blockModel: 'layer-2-bags',
    trashModels: ['bag-black', 'bag-white', 'bag-torn'],
  },
  {
    id: 'bottles',
    pieces: 700,
    resistance: 26,
    moneyPerPiece: 5,
    blockModel: 'layer-3-bottles',
    trashModels: ['bottle', 'bottle-crushed', 'can', 'jug'],
  },
  {
    id: 'mud',
    pieces: 1100,
    resistance: 47,
    moneyPerPiece: 11,
    blockModel: 'layer-4-mud',
    trashModels: ['mud-small', 'mud-big', 'mud-slab'],
  },
  {
    id: 'wood',
    pieces: 1500,
    resistance: 84,
    moneyPerPiece: 23,
    blockModel: 'layer-5-wood',
    trashModels: ['plank', 'crate-broken', 'log'],
  },
  {
    id: 'tires',
    pieces: 1900,
    resistance: 151,
    moneyPerPiece: 52,
    blockModel: 'layer-6-tires',
    trashModels: ['tire-car', 'tire-motorcycle'],
  },
  {
    id: 'metal',
    pieces: 2100,
    resistance: 272,
    moneyPerPiece: 113,
    blockModel: 'layer-7-metal',
    trashModels: ['metal-pipe', 'metal-sheet', 'gear', 'hubcap'],
  },
  {
    id: 'concrete',
    pieces: 2200,
    resistance: 490,
    moneyPerPiece: 249,
    blockModel: 'layer-8-concrete',
    trashModels: ['concrete-block', 'concrete-rebar', 'stone'],
  },
] as const satisfies readonly Layer[];

export type LayerId = (typeof LAYERS)[number]['id'];
