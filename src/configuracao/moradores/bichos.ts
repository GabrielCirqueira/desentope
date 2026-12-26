// O cachorro Caramelo e o gato (F18, tópico 171).
import type { RegionId } from '#configuracao/regioes/regioes';

export const DOG = {
  /** Segue a pessoa a esta distância, e senta quando ela para. */
  followMeters: 3,
  trotMetersPerSecond: 4.4,
  /** Longe assim, corre para alcançar; mais longe ainda, aparece ao lado. */
  runAfterMeters: 6,
  runMetersPerSecond: 7.5,
  jumpAfterMeters: 25,
  /** A pessoa conta como parada abaixo desta velocidade. */
  stillMetersPerSecond: 0.3,
  /** Aponta um raro que falta: até esta distância dele, uma vez a cada tanto. */
  pointMeters: 10,
  pointSeconds: 3,
  secondBarkSeconds: 0.5,
  pointEverySeconds: 40,
} as const;

export const CAT = {
  moveEverySeconds: 300,
  walkMetersPerSecond: 1.2,
  fleeMetersPerSecond: 5,
  /** Foge se a pessoa corre a menos disto. */
  scareMeters: 5,
  /** Lugares de dormir por região; vale o primeiro limpo. */
  spots: {
    plaza: [
      [-13, 8.5],
      [5.5, 9],
      [-6, -15],
      [17, 6],
    ],
    market: [
      [-18, -4],
      [18, 6],
      [0, -14],
      [-10, 12],
    ],
    park: [
      [-18, 2],
      [16, 8],
      [0, -16],
      [-8, 14],
    ],
  } satisfies Record<RegionId, readonly (readonly [number, number])[]>,
} as const;

export const PETS = {
  /** Com E, até esta distância, faz carinho. */
  petMeters: 1.8,
  petSeconds: 2.5,
} as const;
