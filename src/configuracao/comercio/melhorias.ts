// As 4 melhorias. O efeito é composto a cada nível: valor × (1 + effectPerLevel) ^ nível.
// O preço do próximo nível é baseCost × costGrowth ^ nível atual.
export interface Melhoria {
  nivelMaximo: number;
  valorDaBase: number;
  efeitoPorNivel: number;
  custoDaBase: number;
  crescimentoDoCusto: number;
}

export const MELHORIAS = {
  /** Largura da ferramenta de chão, em metros. */
  size: {
    nivelMaximo: 19,
    valorDaBase: 0.55,
    efeitoPorNivel: 0.24,
    custoDaBase: 22,
    crescimentoDoCusto: 2.72,
  },
  /** Quanto o lodo cede e o dano por puxada. */
  strength: {
    nivelMaximo: 28,
    valorDaBase: 2,
    efeitoPorNivel: 0.35,
    custoDaBase: 19,
    crescimentoDoCusto: 2.05,
  },
  /** Puxadas por segundo. */
  speed: {
    nivelMaximo: 18,
    valorDaBase: 1.6,
    efeitoPorNivel: 0.09,
    custoDaBase: 38,
    crescimentoDoCusto: 3.952,
  },
  /** Peças que cabem na mochila. */
  backpack: {
    nivelMaximo: 20,
    valorDaBase: 28,
    efeitoPorNivel: 0.25,
    custoDaBase: 45,
    crescimentoDoCusto: 2.124,
  },
} as const satisfies Record<string, Melhoria>;

/**
 * O Escovão, do nível 11 em diante (Tamanho 10 a 19): a máquina já é larga, então ela cresce pouco
 * e passa a limpar com mais força; e o preço sobe devagar.
 */
export const TAMANHO_ATRASADO = {
  depoisNivel: 9,
  efeitoPorNivel: 0.03,
  forcaPorNivel: 0.12,
  crescimentoDoCusto: 1.3,
} as const;

/** Cada região aberta libera estes níveis a mais em cada melhoria (tópico 195). */
export const NIVEIS_DA_MELHORIA_POR_REGIAO = 5;
export const MELHORIAS_COM_NIVEIS_DA_REGIAO: readonly IdDaMelhoria[] = [
  'size',
  'strength',
  'speed',
  'backpack',
];

/** A Velocidade também apressa o passo, este tanto por nível. */
export const CAMINHADA_POR_NIVEL_DA_VELOCIDADE = 0.045;

export type IdDaMelhoria = keyof typeof MELHORIAS;
export type NiveisDaMelhoria = Record<IdDaMelhoria, number>;

/** A ordem dos cartões: as teclas 1 a 4. */
export const IDS_DA_MELHORIA: readonly IdDaMelhoria[] = ['size', 'strength', 'speed', 'backpack'];
