// As 8 áreas da praça: uma por material, na ordem em que o jogo as apresenta (a ordem de jogo é
// livre). As peças somam 10.000; só a posição de cada alvo é sorteada. Ver docs/referencia/jogo.md.
import type { LayerId } from '#configuracao/lixo/resistencia';

export interface AreaRules {
  id: LayerId;
  /** Dano para soltar uma peça de monte. */
  resistance: number;
  moneyPerPiece: number;
  /** Quantas peças há em montes, divididas em partes iguais entre eles. */
  pilePieces: number;
  piles: number;
  /** Cada solto vale uma peça. */
  looseCount: number;
  bigCount: number;
  piecesPerBig: number;
  dirtCount: number;
  piecesPerDirt: number;
  /** O ralo da área, no centro dela. */
  piecesPerDrain: number;
  /** Só nas regiões de fora: o segundo material, que traz 30% dos modelos. */
  second?: LayerId;
}

export const AREAS = [
  {
    id: 'leaves',
    resistance: 7,
    moneyPerPiece: 1,
    pilePieces: 117,
    piles: 5,
    looseCount: 10,
    bigCount: 1,
    piecesPerBig: 9,
    dirtCount: 2,
    piecesPerDirt: 6,
    piecesPerDrain: 2,
  },
  {
    id: 'bags',
    resistance: 12,
    moneyPerPiece: 2,
    pilePieces: 280,
    piles: 6,
    looseCount: 16,
    bigCount: 1,
    piecesPerBig: 21,
    dirtCount: 3,
    piecesPerDirt: 9,
    piecesPerDrain: 6,
  },
  {
    id: 'bottles',
    resistance: 24,
    moneyPerPiece: 6,
    pilePieces: 560,
    piles: 6,
    looseCount: 31,
    bigCount: 2,
    piecesPerBig: 21,
    dirtCount: 4,
    piecesPerDirt: 14,
    piecesPerDrain: 11,
  },
  {
    id: 'mud',
    resistance: 47,
    moneyPerPiece: 14,
    pilePieces: 880,
    piles: 7,
    looseCount: 46,
    bigCount: 2,
    piecesPerBig: 33,
    dirtCount: 5,
    piecesPerDirt: 18,
    piecesPerDrain: 18,
  },
  {
    id: 'wood',
    resistance: 108,
    moneyPerPiece: 31,
    pilePieces: 1200,
    piles: 8,
    looseCount: 66,
    bigCount: 3,
    piecesPerBig: 30,
    dirtCount: 6,
    piecesPerDirt: 20,
    piecesPerDrain: 24,
  },
  {
    id: 'tires',
    resistance: 227,
    moneyPerPiece: 77,
    pilePieces: 1520,
    piles: 8,
    looseCount: 82,
    bigCount: 3,
    piecesPerBig: 38,
    dirtCount: 7,
    piecesPerDirt: 22,
    piecesPerDrain: 30,
  },
  {
    id: 'metal',
    resistance: 443,
    moneyPerPiece: 181,
    pilePieces: 1680,
    piles: 9,
    looseCount: 92,
    bigCount: 3,
    piecesPerBig: 42,
    dirtCount: 8,
    piecesPerDirt: 21,
    piecesPerDrain: 34,
  },
  {
    id: 'concrete',
    resistance: 864,
    moneyPerPiece: 432,
    pilePieces: 1760,
    piles: 10,
    looseCount: 93,
    bigCount: 4,
    piecesPerBig: 33,
    dirtCount: 9,
    piecesPerDirt: 20,
    piecesPerDrain: 35,
  },
] as const satisfies readonly AreaRules[];

export const TOTAL_PIECES = 10_000;

/** Peças de cada área ao começar (todos os tipos pesam 1 por peça). */
export const AREA_TOTALS: readonly number[] = AREAS.map(
  (area) =>
    area.pilePieces +
    area.looseCount +
    area.bigCount * area.piecesPerBig +
    area.dirtCount * area.piecesPerDirt +
    area.piecesPerDrain,
);

/** Quantos alvos há na partida: o ralo, os grandes, os montes, as sujeiras e os soltos de cada área. */
export const TARGET_COUNT = AREAS.reduce(
  (sum, area) => sum + 1 + area.bigCount + area.piles + area.dirtCount + area.looseCount,
  0,
);

/** O concreto rende muito: os montes e objetos grandes dele esperam estas áreas prontas (D8). */
export const AREA_LOCK = { area: 7, areasNeeded: 4 } as const;
