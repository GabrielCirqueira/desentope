// O cachorro Caramelo e o gato.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export const CACHORRO = {
  /** Segue a pessoa a esta distância, e senta quando ela para. */
  acompanhamentoEmMetros: 3,
  troteEmMetrosPorSegundo: 4.4,
  /** Longe assim, corre para alcançar; mais longe ainda, aparece ao lado. */
  corridaDepoisEmMetros: 6,
  corridaEmMetrosPorSegundo: 7.5,
  puloDepoisEmMetros: 25,
  /** A pessoa conta como parada abaixo desta velocidade. */
  aindaEmMetrosPorSegundo: 0.3,
  /** Aponta um raro que falta: até esta distância dele, uma vez a cada tanto. */
  pontoEmMetros: 10,
  pontoEmSegundos: 3,
  latidoDoSegundoEmSegundos: 0.5,
  intervaloDoPontoEmSegundos: 40,
  /** Dá a volta em montes e objetos grandes com esta folga. */
  desvio: {
    folgaEmMetros: 0.3,
    /** O caminho é procurado em casas deste tamanho, num quadrado em volta dele. */
    casaEmMetros: 0.5,
    casasPorLado: 81,
    /** De quanto em quanto tempo procura de novo: a pessoa anda. */
    intervaloEmSegundos: 0.8,
    /** Pessoa em cima de um monte: a esta distância dela o monte não fecha o caminho. */
    chegadaEmMetros: 2,
  },
} as const;

export const GATO = {
  segundosParaMoverIntervalo: 300,
  caminhadaEmMetrosPorSegundo: 1.2,
  fugaEmMetrosPorSegundo: 5,
  /** Foge se a pessoa corre a menos disto. */
  sustoEmMetros: 5,
  /** Lugares de dormir por região; vale o primeiro limpo. */
  pontos: {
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
  } satisfies Record<IdDaRegiao, readonly (readonly [number, number])[]>,
} as const;

export const BICHOS = {
  /** Com E, até esta distância, faz carinho. */
  bichoEmMetros: 1.8,
  bichoEmSegundos: 2.5,
} as const;
