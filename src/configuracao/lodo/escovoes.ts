// A ferramenta de chão: cresce com o nível de Tamanho. A cabeça fica à frente da pessoa e apaga
// uma faixa da largura dela.

import { MELHORIAS, TAMANHO_ATRASADO } from '#configuracao/comercio/melhorias';

export type TipoDaFerramentaDoChao = 'brush' | 'broom' | 'mop' | 'squeegee' | 'washer' | 'machine';

/** A ferramenta de cada nível de Tamanho; do 9 em diante é sempre a máquina. */
const TIPOS: readonly TipoDaFerramentaDoChao[] = [
  'brush',
  'broom',
  'broom',
  'mop',
  'mop',
  'squeegee',
  'squeegee',
  'washer',
  'washer',
  'machine',
];
const { valorDaBase, efeitoPorNivel } = MELHORIAS.size;

export interface FerramentaDoChao {
  tipo: TipoDaFerramentaDoChao;
  larguraEmMetros: number;
  /** O quanto limpa mais fundo que a força da pessoa. */
  fatorDaForca: number;
  /** Esfrega de um lado para o outro; os outros empurram reto. */
  esfregadas: boolean;
}

/** O modelo de cada tipo e a largura da cabeça dele, em metros, antes de alargar. */
export const MODELOS_DO_CHAO = {
  brush: { model: 'hand-brush', larguraEmMetros: 0.55 },
  broom: { model: 'push-broom', larguraEmMetros: 0.72 },
  mop: { model: 'mop', larguraEmMetros: 1.01 },
  squeegee: { model: 'squeegee', larguraEmMetros: 1.62 },
  washer: { model: 'floor-scrubber', larguraEmMetros: 2.48 },
  machine: { model: 'mega-scrubber', larguraEmMetros: 3.81 },
} as const;

/** Quantos níveis além do último tipo. */
const atrasadoDe = (nivel: number): number => Math.max(0, nivel - TAMANHO_ATRASADO.depoisNivel);

const NIVEIS = Array.from({ length: MELHORIAS.size.nivelMaximo + 1 }, (_, nivel) => ({
  nivel,
  tipo: TIPOS[Math.min(nivel, TIPOS.length - 1)] ?? 'machine',
}));

export const FERRAMENTAS_DO_CHAO: readonly FerramentaDoChao[] = NIVEIS.map(({ tipo, nivel }) => ({
  tipo,
  larguraEmMetros:
    valorDaBase *
    (1 + efeitoPorNivel) ** (nivel - atrasadoDe(nivel)) *
    (1 + TAMANHO_ATRASADO.efeitoPorNivel) ** atrasadoDe(nivel),
  fatorDaForca: 1 + TAMANHO_ATRASADO.forcaPorNivel * atrasadoDe(nivel),
  esfregadas: tipo === 'brush' || tipo === 'broom' || tipo === 'mop',
}));

/** Onde a força não vence a lama, o Escovão anda mais devagar em vez de deixar resto. */
export const PASSO_DO_ESCOVAO = {
  /** Nunca menos que esta parte do passo normal. */
  parteMinima: 0.6,
  /** Os largos pesam: até o último nível desta lista, o passo na lama desce até esta parte. */
  pesoDoLargo: { doNivel: 4, ateNivel: 7, parte: 0.9 },
  /** Quanto cada metro de largura rende: o círculo de antes passava pi/4 da largura em cada casa. */
  rendimentoPorMetro: Math.PI / 4 / 0.35,
  /** Quanto a lâmina vira por segundo para ficar de frente para onde se anda. */
  viradaPorSegundo: 10,
  /** Abaixo disto a pessoa está parada: a lâmina fica de frente para o olhar. */
  andandoEmMetrosPorSegundo: 0.5,
} as const;

/** Tira estreita ou ilhota que sobra perto da passada: escorre sozinha e paga como o resto. */
export const FIAPO = {
  /** A tira mais fina que esta parte da largura do Escovão escorre, dentro destes limites. */
  parteDaLargura: 0.25,
  larguraEmMetros: { minima: 0.2, maxima: 0.8 },
  /** Área da ilhota, em casas: perto de 0,15 m². */
  casasDaIlha: 14,
  /** Só perto de onde a cabeça passou nestes segundos, e a esta folga da faixa. */
  lembrarEmSegundos: 5,
  folgaEmMetros: 0.4,
  /** De quanto em quanto tempo confere, e em quantas vezes o fiapo some. */
  conferirEmSegundos: 0.2,
  vezes: 4,
  /** Guarda um lugar a cada tanto andado. */
  distanciaEmMetros: 0.3,
  lugares: 128,
} as const;

export const FERRAMENTA_DO_CHAO = {
  /** A cabeça fica entre estas distâncias à frente, conforme a altura do olhar. */
  pertoEmMetros: 1.3,
  longeEmMetros: 2.6,
  /**
   * A gigante fica mais longe, para caber na vista, e a pessoa sobe um pouco. Ela nunca cobre a
   * mira: baixou o olhar, vem para perto o bastante para o alto dela ficar abaixo do centro.
   */
  gigante: {
    pertoEmMetros: 1.1,
    longeEmMetros: 3.2,
    elevacaoDoOlhoEmMetros: 0.1,
    /** O corpo é achatado nesta parte e quase não sai do chão: o alto fica a esta altura. */
    elevacaoEmMetros: 0.06,
    parteDaAltura: 0.35,
    topoEmMetros: 0.6,
    /** Do meio até a borda da frente. */
    frenteEmMetros: 0.63,
    /** A folga entre o alto dela e a mira. */
    limpoEmRadianos: 0.15,
  },
  alturaDoOlhoEmMetros: 1.6,
  esfregadaEmRadianosPorSegundo: 9,
  esfregadaEmMetros: 0.16,
  /** Lodo que paga: por m² vezes a resistência da zona, mais um bônus por área. */
  dinheiroPorMetroDaResistencia: 0.202,
  areaBonus: 0.06,
  /** Resistência de cada zona (as 8 áreas e o resto), para o pagamento. */
  resistenciaDaZona: [8, 15, 27, 48, 88, 161, 294, 535, 4],
} as const;
