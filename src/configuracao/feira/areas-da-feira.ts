// As 6 áreas da feira: cada uma tem um material principal e um segundo, e por
// isso pede duas ferramentas. Parte das regras de cada material vem da praça (`areas.ts`); o que
// muda aqui é a quantidade de montes, de objetos grandes e de sujeira, e o preço, que é maior.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { AREAS, type RegrasDaArea } from '#configuracao/lixo/areas-da-praca';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

/** Peças a mais em cada monte da feira: alonga a região sem pedir mais lugar no mapa. */
export const FATOR_DO_MONTE_DA_FEIRA = 5;

/** A moeda antiga escondida em cada área da feira e do parque: paga 90 s de ganho. */
export const MOEDA_DA_REGIAO = {
  rendaEmSegundos: 90,
  minimoEmDinheiro: 250,
} as const;

/** Montes próprios da feira por índice de material da praça: paletes, engradados e sacos compridos. */
export const MODELOS_DO_MONTE_DA_FEIRA: readonly (readonly NomeDoModelo[])[] = [
  ['leaves-large', 'leaves-medium'],
  ['bags-long'],
  ['bottles-crates'],
  ['mud'],
  ['wood-pallets'],
  ['tires'],
  ['metal'],
  ['rubble'],
];

/** Os 8 soltos próprios da feira, distribuídos pelos materiais das áreas. */
export const MODELOS_DO_SOLTO_DA_FEIRA: readonly (readonly NomeDoModelo[])[] = [
  ['apple-core', 'banana-peel', 'fruit-net'],
  ['fruit-net', 'banana-peel', 'apple-core', 'egg-carton'],
  ['milk-carton', 'egg-carton', 'fruit-net'],
  ['fish-bone', 'banana-peel', 'apple-core'],
  ['crate-broken', 'cardboard-box', 'egg-carton'],
  ['cardboard-box', 'crate-broken'],
  ['fish-bone', 'milk-carton', 'crate-broken'],
  ['crate-broken', 'cardboard-box'],
];

interface AreaDaFeira {
  material: IdDoMaterial;
  second: IdDoMaterial;
  /** Quanto paga cada peça. Cada área paga mais que a anterior, e a primeira, mais que o metal da praça. */
  dinheiroPorPeca: number;
  montes: number;
  quantidadeDeGrandes: number;
  quantidadeDeSujeiras: number;
}

/** Na ordem de `region-market.json`: noroeste, norte, nordeste, sudoeste, sul e sudeste. */
const PLANO: readonly AreaDaFeira[] = [
  {
    material: 'bags',
    second: 'bottles',
    dinheiroPorPeca: 112,
    montes: 6,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 5,
  },
  {
    material: 'wood',
    second: 'bags',
    dinheiroPorPeca: 114,
    montes: 7,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 6,
  },
  {
    material: 'mud',
    second: 'wood',
    dinheiroPorPeca: 116,
    montes: 7,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 6,
  },
  {
    material: 'bottles',
    second: 'wood',
    dinheiroPorPeca: 118,
    montes: 6,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 5,
  },
  {
    material: 'wood',
    second: 'metal',
    dinheiroPorPeca: 120,
    montes: 8,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 7,
  },
  {
    material: 'metal',
    second: 'concrete',
    dinheiroPorPeca: 122,
    montes: 8,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 8,
  },
];

function montar(plano: AreaDaFeira): RegrasDaArea {
  const base = AREAS.find((area) => area.id === plano.material) ?? (AREAS[0] as RegrasDaArea);
  return {
    ...base,
    second: plano.second,
    dinheiroPorPeca: plano.dinheiroPorPeca,
    montes: plano.montes,
    pecasDoMonte: Math.round(
      ((base.pecasDoMonte * plano.montes) / base.montes) * FATOR_DO_MONTE_DA_FEIRA,
    ),
    quantidadeDeGrandes: plano.quantidadeDeGrandes,
    quantidadeDeSujeiras: plano.quantidadeDeSujeiras,
  };
}

export const AREAS_DA_FEIRA: readonly RegrasDaArea[] = PLANO.map(montar);

export const TOTAIS_DA_AREA_DA_FEIRA: readonly number[] = AREAS_DA_FEIRA.map(
  (area) =>
    area.pecasDoMonte +
    area.quantidadeDeSoltos +
    area.quantidadeDeGrandes * area.pecasPorGrande +
    area.quantidadeDeSujeiras * area.pecasPorSujeira +
    area.pecasPorRalo,
);
