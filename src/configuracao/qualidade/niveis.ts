// Níveis de qualidade, do mais leve ao mais bonito. Cada um tem o próprio conjunto de modelos.
import type { DirecaoDosModelos } from '#configuracao/qualidade/pastas-dos-modelos';

export const NIVEIS_DA_QUALIDADE = ['light', 'normal', 'ultra'] as const;
export type NivelDaQualidade = (typeof NIVEIS_DA_QUALIDADE)[number];

export interface AjusteDaQualidade {
  /** Pasta do modelo de perto. */
  direcaoDosModelos: DirecaoDosModelos;
  /** Pasta dos alvos de longe e do cenário. As duas são do mesmo par, para a cor não mudar na troca. */
  direcaoDeLonge: DirecaoDosModelos;
  /** Até onde o cenário e as pessoas usam o modelo de perto. Zero: o cenário é sempre o de longe. */
  cenarioDePertoEmMetros: number;
  /** O mesmo para as peças de prédio (`kit/building-*`), que são as mais pesadas do cenário. */
  prediosDePertoEmMetros: number;
  /** No máximo, quantas peças soltas aparecem na pilha. */
  pecasDoSolto: number;
  /** Até onde o lixo usa o modelo de perto. Zero: um modelo só. Nenhum alvo some por distância. */
  desenhoDoNormalEmMetros: number;
  /** Pontos desenhados por ponto da tela, no máximo (telas densas). */
  proporcaoDoPixelMaximo: number;
  /** Total de pixels da imagem 3D. Acima disso ela é desenhada menor e ampliada. */
  desenharMaximoEmPixels: number;
  /** Só vale na criação do desenhista: igual em todos os níveis, para trocar com o jogo aberto. */
  antialias: boolean;
  sombras: boolean;
  /** Falso: só prédio e árvore fazem sombra. */
  sombrasDoDetalhe: boolean;
  /** Reflexo da água: largura da imagem e de quantos em quantos quadros ela é redesenhada. */
  reflexo: { larguraEmPixels: number; quadrosDoIntervalo: number };
  /** Lado do mapa de sombra do sol, em pixels. */
  tamanhoDoMapaDaSombra: number;
  /** Pontos por lado da imagem da lama: múltiplo da grade de 512, que tem casas de 10 cm. */
  ladoDaMascaraDaLama: number;
  /** Distância entre os pontos da malha que dá altura à lama. Zero: sem malha, só pintada. */
  malhaDaLamaEmMetros: number;
  /** A resolução começa (e não passa) daqui; 1 = a da tela. */
  escalaMaxima: number;
  /** Até onde a resolução automática pode baixar. Igual a `escalaMaxima`: nunca baixa. */
  escalaMinima: number;
}

export const AJUSTES_DA_QUALIDADE: Record<NivelDaQualidade, AjusteDaQualidade> = {
  light: {
    direcaoDosModelos: 'models-light',
    direcaoDeLonge: 'models-light',
    cenarioDePertoEmMetros: 0,
    prediosDePertoEmMetros: 0,
    pecasDoSolto: 60,
    desenhoDoNormalEmMetros: 0,
    proporcaoDoPixelMaximo: 1,
    desenharMaximoEmPixels: 2_073_600,
    antialias: true,
    reflexo: { larguraEmPixels: 384, quadrosDoIntervalo: 3 },
    sombras: true,
    sombrasDoDetalhe: false,
    tamanhoDoMapaDaSombra: 1_024,
    ladoDaMascaraDaLama: 512,
    malhaDaLamaEmMetros: 0,
    escalaMaxima: 0.85,
    escalaMinima: 0.7,
  },
  normal: {
    direcaoDosModelos: 'models-detail',
    direcaoDeLonge: 'models-detail-far',
    cenarioDePertoEmMetros: 14,
    prediosDePertoEmMetros: 14,
    pecasDoSolto: 110,
    desenhoDoNormalEmMetros: 12,
    proporcaoDoPixelMaximo: 1,
    desenharMaximoEmPixels: 2_073_600,
    antialias: true,
    reflexo: { larguraEmPixels: 640, quadrosDoIntervalo: 2 },
    sombras: true,
    sombrasDoDetalhe: true,
    tamanhoDoMapaDaSombra: 2_048,
    ladoDaMascaraDaLama: 1_024,
    malhaDaLamaEmMetros: 0.08,
    escalaMaxima: 1,
    escalaMinima: 0.7,
  },
  ultra: {
    direcaoDosModelos: 'models-ultra',
    direcaoDeLonge: 'models-ultra-far',
    cenarioDePertoEmMetros: 25,
    prediosDePertoEmMetros: 16,
    pecasDoSolto: 150,
    desenhoDoNormalEmMetros: 25,
    proporcaoDoPixelMaximo: 1.5,
    desenharMaximoEmPixels: 8_294_400,
    antialias: true,
    reflexo: { larguraEmPixels: 1_024, quadrosDoIntervalo: 1 },
    sombras: true,
    sombrasDoDetalhe: true,
    tamanhoDoMapaDaSombra: 4_096,
    ladoDaMascaraDaLama: 2_048,
    malhaDaLamaEmMetros: 0.04,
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
