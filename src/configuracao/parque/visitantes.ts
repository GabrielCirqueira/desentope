// Quem se senta no parque. Os lugares saem das mesas e do coreto do mapa.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export interface Assento {
  x: number;
  z: number;
  virado: number;
  /** Quanto o assento é mais alto que um banco comum, em metros. */
  elevacaoEmMetros: number;
  /** O meio do móvel: com sujeira em volta, ninguém senta. */
  tabela: readonly [number, number];
}

/** Os dois lados de um móvel, um de frente para o outro. `axis` é o rumo do primeiro lugar. */
function parVirado(x: number, z: number, eixo: number, longe: number): [Assento, Assento] {
  const lado = (placa: number): Assento => ({
    x: x + Math.sin(eixo) * longe * placa,
    z: z + Math.cos(eixo) * longe * placa,
    virado: placa > 0 ? eixo + Math.PI : eixo,
    elevacaoEmMetros: 0,
    tabela: [x, z],
  });
  return [lado(1), lado(-1)];
}

const [aDoXadrez, bDoXadrez] = parVirado(-8.4, 4.4, -Math.PI / 2, 0.8);
const [aDoPiquenique, bDoPiquenique] = parVirado(-12, -3, 0.2, 0.72);
const [outroA, outroB] = parVirado(-16, 4, 1.2, 0.72);

/** No degrau da frente do coreto, olhando para fora. */
const passo = (x: number): Assento => ({
  x,
  z: 2.65,
  virado: 0,
  elevacaoEmMetros: 0.125,
  tabela: [0, 3.4],
});

export const ASSENTOS_DO_PARQUE = {
  jorge: aDoXadrez,
  cida: aDoPiquenique,
} as const;

/** As mesas são perto umas das outras: aqui a regra é ninguém ao lado de alguém igual.
 * Quem vem passear e senta: o adversário do xadrez, o piquenique e o coreto. */
export const VISITANTES: readonly { model: NomeDoModelo; assento: Assento }[] = [
  { model: 'grandma', assento: bDoXadrez },
  { model: 'man', assento: bDoPiquenique },
  { model: 'baker', assento: outroA },
  { model: 'kid', assento: outroB },
  { model: 'man', assento: passo(-0.55) },
  { model: 'grandma', assento: passo(0.55) },
];

export const VIDA_DO_PARQUE = {
  /** O chão limpo em volta do móvel para alguém se sentar, em metros. */
  limpoEmMetros: 1.2,
  /** O Léo corre em volta do coreto. */
  corredor: { raioEmMetros: 5, metrosPorSegundo: 3.2 },
  /** O Caramelo para a esta distância do monte do osso e late de tempos em tempos. */
  osso: { posicaoEmMetros: 1.8, intervaloDoLatidoEmSegundos: 6 },
} as const;
