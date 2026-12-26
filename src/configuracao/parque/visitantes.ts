// Quem se senta no parque (F35, tópico 194). Os lugares saem das mesas e do coreto do mapa.
import type { ModelName } from '#configuracao/cena/modelos';

export interface Seat {
  x: number;
  z: number;
  facing: number;
  /** Quanto o assento é mais alto que um banco comum, em metros. */
  liftMeters: number;
  /** O meio do móvel: com sujeira em volta, ninguém senta. */
  table: readonly [number, number];
}

/** Os dois lados de um móvel, um de frente para o outro. `axis` é o rumo do primeiro lugar. */
function facingPair(x: number, z: number, axis: number, away: number): [Seat, Seat] {
  const side = (sign: number): Seat => ({
    x: x + Math.sin(axis) * away * sign,
    z: z + Math.cos(axis) * away * sign,
    facing: sign > 0 ? axis + Math.PI : axis,
    liftMeters: 0,
    table: [x, z],
  });
  return [side(1), side(-1)];
}

const [chessA, chessB] = facingPair(-8.4, 4.4, -Math.PI / 2, 0.8);
const [picnicA, picnicB] = facingPair(-12, -3, 0.2, 0.72);
const [otherA, otherB] = facingPair(-16, 4, 1.2, 0.72);

/** No degrau da frente do coreto, olhando para fora. */
const step = (x: number): Seat => ({ x, z: 2.65, facing: 0, liftMeters: 0.125, table: [0, 3.4] });

export const PARK_SEATS = {
  jorge: chessA,
  cida: picnicA,
} as const;

/** Quem vem passear e senta: o adversário do xadrez, o piquenique e o coreto. */
export const VISITORS: readonly { model: ModelName; seat: Seat }[] = [
  { model: 'man', seat: chessB },
  { model: 'kid', seat: picnicB },
  { model: 'grandma', seat: otherA },
  { model: 'baker', seat: otherB },
  { model: 'man', seat: step(-0.55) },
  { model: 'kid', seat: step(0.55) },
];

export const PARK_LIFE = {
  /** O chão limpo em volta do móvel para alguém se sentar, em metros. */
  cleanMeters: 1.2,
  /** O Léo corre em volta do coreto. */
  runner: { radiusMeters: 5, metersPerSecond: 3.2 },
  /** O Caramelo para a esta distância do monte do osso e late de tempos em tempos. */
  bone: { standMeters: 1.8, barkEverySeconds: 6 },
} as const;
