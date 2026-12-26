// Níveis de qualidade. Os três têm a mesma cara: mudam só a nitidez e a distância.
export const NIVEIS_DA_QUALIDADE = ['light', 'normal', 'high'] as const;
export type NivelDaQualidade = (typeof NIVEIS_DA_QUALIDADE)[number];

/** Os modelos leves têm os mesmos nomes, partes e encaixes: só a pasta muda. */
export type DirecaoDosModelos = 'models' | 'models-light';

export interface AjusteDaQualidade {
  /** Pasta do modelo de perto. O cenário e os alvos de longe usam sempre a leve. */
  direcaoDosModelos: DirecaoDosModelos;
  /** No máximo, quantas peças soltas aparecem na pilha. */
  pecasDoSolto: number;
  /** Até onde o alvo usa o modelo normal; mais longe, o leve. Nenhum alvo some por distância. */
  desenhoDoNormalEmMetros: number;
  /** Pontos desenhados por ponto da tela, no máximo (telas densas). */
  proporcaoDoPixelMaximo: number;
  /** Total de pixels da imagem 3D. Acima disso ela é desenhada menor e ampliada. */
  desenharMaximoEmPixels: number;
  /** Só vale na criação da tela de desenho: trocar pede reiniciar o jogo. */
  antialias: boolean;
  sombras: boolean;
  /** Falso: só prédio e árvore fazem sombra (F42, decisão D6). */
  sombrasDoDetalhe: boolean;
  /** Reflexo da água: largura da imagem e de quantos em quantos quadros ela é redesenhada. */
  reflexo: { larguraEmPixels: number; quadrosDoIntervalo: number };
  /** Lado do mapa de sombra do sol, em pixels. */
  tamanhoDoMapaDaSombra: number;
  /** A resolução começa (e não passa) daqui; 1 = a da tela. */
  escalaMaxima: number;
  /** Até onde a resolução automática pode baixar. Igual a `maxScale`: nunca baixa. */
  escalaMinima: number;
}

export const AJUSTES_DA_QUALIDADE: Record<NivelDaQualidade, AjusteDaQualidade> = {
  light: {
    direcaoDosModelos: 'models',
    pecasDoSolto: 60,
    desenhoDoNormalEmMetros: 2.5,
    proporcaoDoPixelMaximo: 1,
    desenharMaximoEmPixels: 2_073_600,
    antialias: true,
    reflexo: { larguraEmPixels: 384, quadrosDoIntervalo: 3 },
    sombras: true,
    sombrasDoDetalhe: false,
    tamanhoDoMapaDaSombra: 1_024,
    escalaMaxima: 0.85,
    escalaMinima: 0.7,
  },
  normal: {
    direcaoDosModelos: 'models',
    pecasDoSolto: 110,
    desenhoDoNormalEmMetros: 9,
    proporcaoDoPixelMaximo: 1,
    desenharMaximoEmPixels: 2_073_600,
    antialias: true,
    reflexo: { larguraEmPixels: 640, quadrosDoIntervalo: 2 },
    sombras: true,
    sombrasDoDetalhe: true,
    tamanhoDoMapaDaSombra: 2_048,
    escalaMaxima: 1,
    escalaMinima: 0.7,
  },
  high: {
    direcaoDosModelos: 'models',
    pecasDoSolto: 150,
    desenhoDoNormalEmMetros: 25,
    proporcaoDoPixelMaximo: 1.5,
    desenharMaximoEmPixels: 8_294_400,
    antialias: true,
    reflexo: { larguraEmPixels: 1_024, quadrosDoIntervalo: 1 },
    sombras: true,
    sombrasDoDetalhe: true,
    tamanhoDoMapaDaSombra: 4_096,
    escalaMaxima: 1,
    escalaMinima: 1,
  },
};

export const QUALIDADE = {
  /** Mude quando a regra de escolha automática mudar: a medida guardada deixa de valer. */
  versaoDaRegraAutomatica: 2,
  ajustavel: {
    janelaEmSegundos: 1,
    /** Média acima disto: a placa não está dando conta (menos de 54 quadros). */
    quadroLentoEmSegundos: 0.0185,
    /** Média abaixo disto: há folga para voltar a subir. */
    quadroRapidoEmSegundos: 0.0172,
    /** Pausa longa (aba trocada, carregamento) não conta. */
    quadroDoDescarteEmSegundos: 0.25,
    passoParaBaixo: 0.85,
    passoParaCima: 1.1,
    janelasRapidasParaSubida: 5,
  },
  /** Sugestão de baixar a qualidade: só sugere, nunca troca sozinho. */
  sugerir: {
    /** O carregamento e os primeiros quadros não contam. */
    aquecimentoEmSegundos: 2,
    /** No modo automático, a primeira medida dura isto. */
    primeiraAmostraEmSegundos: 5,
    /** Fora do modo automático, quanto tempo lento seguido até sugerir. */
    lentoEmSegundos: 10,
    quadrosDaMediaLenta: 40,
  },
  /** Trechos do nome da placa que indicam desenho por software. */
  nomesDaDesenhistaDoPrograma: ['basic render', 'swiftshader', 'llvmpipe', 'software'],
} as const;
