// Os 8 materiais da praça: peças, resistência e preço.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

// Camadas do entupimento, de cima para baixo. Ver docs/funcionalidades/areas-e-lixo.md.
export interface Area {
  id: string;
  pecas: number;
  /** Dano necessário para soltar uma peça. */
  resistencia: number;
  dinheiroPorPeca: number;
  /** Nomes dos modelos, como estão no arquivo, sem a extensão. */
  modelosDoLixo: readonly NomeDoModelo[];
}

export const MATERIAIS = [
  {
    id: 'leaves',
    pecas: 150,
    resistencia: 8,
    dinheiroPorPeca: 1,
    modelosDoLixo: ['leaf-wide', 'leaf-thin', 'twig-leaves'],
  },
  {
    id: 'bags',
    pecas: 350,
    resistencia: 14,
    dinheiroPorPeca: 2,
    modelosDoLixo: ['bag-black', 'bag-white', 'bag-torn'],
  },
  {
    id: 'bottles',
    pecas: 700,
    resistencia: 26,
    dinheiroPorPeca: 5,
    modelosDoLixo: ['bottle', 'bottle-crushed', 'can', 'jug'],
  },
  {
    id: 'mud',
    pecas: 1100,
    resistencia: 47,
    dinheiroPorPeca: 11,
    modelosDoLixo: ['mud-small', 'mud-big', 'mud-slab'],
  },
  {
    id: 'wood',
    pecas: 1500,
    resistencia: 84,
    dinheiroPorPeca: 23,
    modelosDoLixo: ['plank', 'crate-broken', 'log'],
  },
  {
    id: 'tires',
    pecas: 1900,
    resistencia: 151,
    dinheiroPorPeca: 52,
    modelosDoLixo: ['tire-car', 'tire-motorcycle'],
  },
  {
    id: 'metal',
    pecas: 2100,
    resistencia: 272,
    dinheiroPorPeca: 113,
    modelosDoLixo: ['metal-pipe', 'metal-sheet', 'gear', 'hubcap'],
  },
  {
    id: 'concrete',
    pecas: 2200,
    resistencia: 490,
    dinheiroPorPeca: 249,
    modelosDoLixo: ['concrete-block', 'concrete-rebar', 'stone'],
  },
] as const satisfies readonly Area[];

export type IdDoMaterial = (typeof MATERIAIS)[number]['id'];
