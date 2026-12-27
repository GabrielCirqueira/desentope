// As pegadas de barro que alguém deixa no lugar de um pedido de limpar.

/** Onde cada pegada fica em volta do ponto, em metros: alguém entrou, parou e saiu. */
export const PEGADAS: readonly (readonly [x: number, z: number, giro: number])[] = [
  [-2.6, 1.5, 1.1],
  [-2.1, 0.9, 1.1],
  [-1.5, 1, 1.3],
  [-1.1, 0.4, 1.3],
  [-0.5, 0.6, 1.5],
  [-0.1, 0, 1.7],
  [0.3, 0.7, 2.6],
  [0.6, 0, 0.4],
  [0.9, -0.7, 1.9],
  [1.4, -0.3, 1.9],
  [1.8, -1, 2],
  [2.4, -0.7, 2],
];

export const SUJEIRA_FRESCA = {
  /** O bit de `escolhido` que diz: este pedido é de pegadas, não de lama velha. */
  marca: 1 << 20,
  /** Além da metade da cabeça do Escovão, o que ainda limpa a pegada. */
  folgaEmMetros: 0.2,
  /** O jato da mangueira também lava, até aqui. */
  jatoEmMetros: 0.5,
  /** Pegada em parede ou degrau vem para perto do ponto nestas partes da distância. */
  recuos: [1, 0.6, 0.3, 0],
  desenho: { cor: 0x7a4c28, comprimentoEmMetros: 0.36, larguraEmMetros: 0.15, altura: 0.025 },
} as const;

/** O contorno do que falta limpar num pedido, em quadrados deste lado. */
export const CONTORNO = {
  ladoEmMetros: 0.5,
  /** O maior raio de um pedido, em quadrados para cada lado. */
  alcance: 11,
  /** Este pouco de lama espalhada não segura o pedido. */
  parteQueSobra: 0.03,
  larguraEmMetros: 0.09,
  elevacaoEmMetros: 0.12,
  /** Refeito a cada tanto: a lama muda a cada passo. */
  refazerEmSegundos: 0.2,
} as const;
