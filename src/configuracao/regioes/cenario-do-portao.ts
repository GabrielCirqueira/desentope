// Cenário de 6 m atrás de cada portão da praça: paredes laterais, chão,
// fachada ao fundo e 3 peças da região, sem alterar o mapa gravado nem a colisão.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export interface PecaDoPortal {
  model: NomeDoModelo;
  x: number;
  y: number;
  z: number;
  rotationY: number;
}

/** O fim da rua, que o mapa gravado deixou sem chão: o asfalto segue até a fachada. */
export const FIM_DA_RUA: PecaDoPortal = {
  model: 'road-straight',
  x: 26,
  y: 0.449,
  z: 26,
  rotationY: 0,
};

export const CENA_DO_PORTAL = {
  /** Distância da grade (23,5 m) até a linha das fachadas da praça (26 m). */
  desvioDaParedeEmMetros: 2.5,
  /** Profundidade da entrada a partir da fachada escondida. */
  profundidadeEmMetros: 6,
  /** Meia largura da grade, para girar presa na dobradiça da ponta. */
  dobradicaEmMetros: 1.92,
  /** Giro do cone no ar enquanto salta na abertura. */
  inclinacaoDoConeEmRadianos: 0.35,
  /** Nos modelos detalhados, quanto a parede do lado entra para não dividir o plano com a fachada vizinha. */
  recuoDaParedeEmMetros: 0.06,
  /** Paredes laterais: duas colunas de 4 m cobrem os 6 m de fundo sem fresta. */
  paredesDoLado: [
    // Lado esquerdo de quem olha (+x local): vizinho vai até 9,5 m acima da calçada.
    { x: 1.98, z: 2, rotationY: -Math.PI / 2, alturas: [0, 3, 6.5] },
    { x: 1.975, z: 4, rotationY: -Math.PI / 2, alturas: [0, 3, 6.5] },
    // Lado direito de quem olha (-x local): vizinho vai até 12,5 m acima da calçada.
    { x: -1.98, z: 2, rotationY: Math.PI / 2, alturas: [0, 3, 6, 9.5] },
    { x: -1.975, z: 4, rotationY: Math.PI / 2, alturas: [0, 3, 6, 9.5] },
  ],
  regioes: {
    plaza: {
      chaos: [
        { model: 'sidewalk-plain', x: 0, y: 0, z: 2, rotationY: 0 },
        { model: 'sidewalk-plain', x: 0, y: -0.002, z: 4, rotationY: 0 },
      ],
      fachadaDoFundo: [
        { model: 'building-door', x: 0, y: 0, z: 6, rotationY: Math.PI },
        { model: 'building-a-windows', x: 0, y: 3.5, z: 6, rotationY: Math.PI },
        { model: 'building-a-balcony', x: 0, y: 6.5, z: 6, rotationY: Math.PI },
        { model: 'building-roof', x: 0, y: 9.5, z: 6, rotationY: Math.PI },
      ],
      pecas: [
        { model: 'bench', x: 1.3, y: 0, z: 3.4, rotationY: -Math.PI / 2 },
        { model: 'tree', x: -1, y: 0, z: 4.6, rotationY: 0 },
      ],
    },
    market: {
      chaos: [
        { model: 'sidewalk-plain', x: 0, y: 0, z: 2, rotationY: 0 },
        { model: 'sidewalk-plain', x: 0, y: -0.002, z: 4, rotationY: 0 },
      ],
      fachadaDoFundo: [
        { model: 'building-shop-blue', x: 0, y: 0, z: 6, rotationY: Math.PI },
        { model: 'building-a-windows', x: 0, y: 3.5, z: 6, rotationY: Math.PI },
        { model: 'building-a-balcony', x: 0, y: 6.5, z: 6, rotationY: Math.PI },
        { model: 'building-roof', x: 0, y: 9.5, z: 6, rotationY: Math.PI },
      ],
      pecas: [
        { model: 'stall-fruit', x: 0.85, y: 0, z: 2.95, rotationY: Math.PI - 0.32 },
        { model: 'stall-pastel', x: -0.85, y: 0, z: 4.15, rotationY: Math.PI + 0.28 },
        { model: 'crate-tomato', x: 1.38, y: 0, z: 1.45, rotationY: Math.PI - 0.45 },
      ],
    },
    park: {
      chaos: [
        { model: 'sidewalk-plain', x: 0, y: 0, z: 1.6, rotationY: 0 },
        { model: 'floor-grass', x: 0, y: 0.002, z: 4.2, rotationY: 0 },
      ],
      fachadaDoFundo: [
        { model: 'building-shop-green', x: 0, y: 0, z: 6, rotationY: Math.PI },
        { model: 'building-b-windows', x: 0, y: 3.5, z: 6, rotationY: Math.PI },
        { model: 'building-b-windows', x: 0, y: 6.5, z: 6, rotationY: Math.PI },
        { model: 'building-roof', x: 0, y: 9.5, z: 6, rotationY: Math.PI },
      ],
      pecas: [
        { model: 'tree-large', x: -0.7, y: 0.14, z: 4.35, rotationY: 0.4 },
        { model: 'slide', x: 0.95, y: 0.12, z: 3.25, rotationY: Math.PI - 0.5 },
        { model: 'flower-bed', x: -1.22, y: 0.04, z: 2.05, rotationY: Math.PI / 2 - 0.12 },
      ],
    },
  } satisfies Partial<
    Record<
      IdDaRegiao,
      {
        chaos: readonly PecaDoPortal[];
        fachadaDoFundo: readonly PecaDoPortal[];
        pecas: readonly PecaDoPortal[];
      }
    >
  >,
} as const;
