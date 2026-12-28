// As 8 áreas da praça: uma por material, na ordem em que o jogo as apresenta (a ordem de jogo é
// livre). As peças somam 10.000; só a posição de cada alvo é sorteada. Ver docs/funcionalidades/areas-e-lixo.md.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

export interface RegrasDaArea {
  id: IdDoMaterial;
  /** Dano para soltar uma peça de monte. */
  resistencia: number;
  dinheiroPorPeca: number;
  /** Quantas peças há em montes, divididas em partes iguais entre eles. */
  pecasDoMonte: number;
  montes: number;
  /** Cada solto vale uma peça. */
  quantidadeDeSoltos: number;
  quantidadeDeGrandes: number;
  pecasPorGrande: number;
  quantidadeDeSujeiras: number;
  pecasPorSujeira: number;
  /** O ralo da área, no centro dela. */
  pecasPorRalo: number;
  /** Só nas regiões de fora: o segundo material, que traz 30% dos modelos. */
  second?: IdDoMaterial;
}

export const AREAS = [
  {
    id: 'leaves',
    resistencia: 7,
    dinheiroPorPeca: 1,
    pecasDoMonte: 117,
    montes: 5,
    quantidadeDeSoltos: 10,
    quantidadeDeGrandes: 1,
    pecasPorGrande: 9,
    quantidadeDeSujeiras: 2,
    pecasPorSujeira: 6,
    pecasPorRalo: 2,
  },
  {
    id: 'bags',
    resistencia: 12,
    dinheiroPorPeca: 2,
    pecasDoMonte: 280,
    montes: 6,
    quantidadeDeSoltos: 16,
    quantidadeDeGrandes: 1,
    pecasPorGrande: 21,
    quantidadeDeSujeiras: 3,
    pecasPorSujeira: 9,
    pecasPorRalo: 6,
  },
  {
    id: 'bottles',
    resistencia: 24,
    dinheiroPorPeca: 6,
    pecasDoMonte: 560,
    montes: 6,
    quantidadeDeSoltos: 31,
    quantidadeDeGrandes: 2,
    pecasPorGrande: 21,
    quantidadeDeSujeiras: 4,
    pecasPorSujeira: 14,
    pecasPorRalo: 11,
  },
  {
    id: 'mud',
    resistencia: 47,
    dinheiroPorPeca: 14,
    pecasDoMonte: 880,
    montes: 7,
    quantidadeDeSoltos: 46,
    quantidadeDeGrandes: 2,
    pecasPorGrande: 33,
    quantidadeDeSujeiras: 5,
    pecasPorSujeira: 18,
    pecasPorRalo: 18,
  },
  {
    id: 'wood',
    resistencia: 108,
    dinheiroPorPeca: 31,
    pecasDoMonte: 1200,
    montes: 8,
    quantidadeDeSoltos: 66,
    quantidadeDeGrandes: 3,
    pecasPorGrande: 30,
    quantidadeDeSujeiras: 6,
    pecasPorSujeira: 20,
    pecasPorRalo: 24,
  },
  {
    id: 'tires',
    resistencia: 227,
    dinheiroPorPeca: 77,
    pecasDoMonte: 1520,
    montes: 8,
    quantidadeDeSoltos: 82,
    quantidadeDeGrandes: 3,
    pecasPorGrande: 38,
    quantidadeDeSujeiras: 7,
    pecasPorSujeira: 22,
    pecasPorRalo: 30,
  },
  {
    id: 'metal',
    resistencia: 443,
    dinheiroPorPeca: 181,
    pecasDoMonte: 1680,
    montes: 9,
    quantidadeDeSoltos: 92,
    quantidadeDeGrandes: 3,
    pecasPorGrande: 42,
    quantidadeDeSujeiras: 8,
    pecasPorSujeira: 21,
    pecasPorRalo: 34,
  },
  {
    id: 'concrete',
    resistencia: 864,
    dinheiroPorPeca: 432,
    pecasDoMonte: 1760,
    montes: 10,
    quantidadeDeSoltos: 93,
    quantidadeDeGrandes: 4,
    pecasPorGrande: 33,
    quantidadeDeSujeiras: 9,
    pecasPorSujeira: 20,
    pecasPorRalo: 35,
  },
] as const satisfies readonly RegrasDaArea[];

export const PECAS_DO_TOTAL = 10_000;

/** Peças de uma área ao começar (todos os tipos pesam 1 por peça). */
export const contarPecas = (area: RegrasDaArea): number =>
  area.pecasDoMonte +
  area.quantidadeDeSoltos +
  area.quantidadeDeGrandes * area.pecasPorGrande +
  area.quantidadeDeSujeiras * area.pecasPorSujeira +
  area.pecasPorRalo;

export const TOTAIS_DA_AREA: readonly number[] = AREAS.map(contarPecas);

/** Quantos alvos há na partida: o ralo, os grandes, os montes, as sujeiras e os soltos de cada área. */
export const QUANTIDADE_DE_ALVOS = AREAS.reduce(
  (soma, area) =>
    soma +
    1 +
    area.quantidadeDeGrandes +
    area.montes +
    area.quantidadeDeSujeiras +
    area.quantidadeDeSoltos,
  0,
);

/** O concreto rende muito: os montes e objetos grandes dele esperam estas áreas prontas. */
export const TRAVA_DA_AREA = { area: 7, areasNecessarias: 4 } as const;
