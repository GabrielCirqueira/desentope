// A ferramenta muda conforme o nível de Força. Em ordem crescente.
export const FERRAMENTAS = [
  { id: 'hand', nivelDaForca: 0 },
  { id: 'shovel', nivelDaForca: 4 },
  { id: 'hook', nivelDaForca: 8 },
  { id: 'hose', nivelDaForca: 12 },
  { id: 'suction', nivelDaForca: 16 },
] as const;

export type IdDaFerramenta = (typeof FERRAMENTAS)[number]['id'];

// ---- Ferramentas de gari ----
// A barra de ferramentas e a barraca ainda não existem: por ora é só a regra de quem tira o quê.

/** O que cada ferramenta de gari é. `hands` são as mãos vazias, que ninguém compra. */
export const IDS_DAS_FERRAMENTAS_DE_GARI = [
  'scrubber',
  'hands',
  'rake',
  'grabber',
  'shovel',
  'hook',
  'hose',
  'axe',
  'sledgehammer',
] as const;
export type IdDaFerramentaDeGari = (typeof IDS_DAS_FERRAMENTAS_DE_GARI)[number];

/** Do que o alvo é feito: é o material que diz qual ferramenta o tira. */
export type Material =
  | 'sludge'
  | 'leaves'
  | 'bags'
  | 'bottles'
  | 'mud'
  | 'wood'
  | 'tires'
  | 'metal'
  | 'concrete'
  | 'big'
  | 'stain'
  | 'drain';

/**
 * Quem tira cada material. Madeira e concreto saem com o gancho e a pá, e mais depressa com o
 * machado e a marreta. Ralo e tampão abrem com qualquer uma, inclusive as mãos.
 */
export const TIRADO_POR: Record<Material, readonly IdDaFerramentaDeGari[]> = {
  sludge: ['scrubber'],
  leaves: ['rake'],
  bags: ['hands'],
  bottles: ['grabber'],
  mud: ['shovel'],
  wood: ['hook', 'axe'],
  tires: ['hook'],
  metal: ['hook'],
  concrete: ['shovel', 'sledgehammer'],
  big: ['hook'],
  stain: ['hose'],
  drain: IDS_DAS_FERRAMENTAS_DE_GARI,
};

/** Os níveis 11 a 15 abrem com a feira e os 16 a 20 com o parque. */
export const LIMITES_DO_NIVEL_DA_FERRAMENTA = { plaza: 10, market: 15, park: 20 } as const;

/** Com o que a partida começa: o Escovão, nível 1, na mão. */
export const FERRAMENTA_INICIAL: IdDaFerramentaDeGari = 'scrubber';

/**
 * Preço das ferramentas: base × crescimento ^ nível atual. O nível 0 é comprar a
 * ferramenta.
 */
export const CUSTO_DAS_FERRAMENTAS_DE_GARI: Partial<
  Record<IdDaFerramentaDeGari, { custoDaBase: number; crescimentoDoCusto: number }>
> = {
  rake: { custoDaBase: 60, crescimentoDoCusto: 1.9 },
  grabber: { custoDaBase: 120, crescimentoDoCusto: 1.9 },
  shovel: { custoDaBase: 300, crescimentoDoCusto: 1.9 },
  hook: { custoDaBase: 700, crescimentoDoCusto: 1.9 },
  hose: { custoDaBase: 1500, crescimentoDoCusto: 1.9 },
  // Opcionais: o gancho e a pá também tiram madeira e concreto, mais devagar.
  axe: { custoDaBase: 3000, crescimentoDoCusto: 1.9 },
  sledgehammer: { custoDaBase: 6000, crescimentoDoCusto: 1.9 },
};

/** As mãos vazias: catam o solto mirado de perto, clicando ou segurando. */
export const MAOS = {
  alcanceEmMetros: 2.5,
  puxadasPorSegundo: 4,
  /** O solto tem de estar à frente: cosseno mínimo do ângulo com o olhar (no chão). */
  minimoParaFrenteProduto: 0.5,
} as const;

/** O gesto de cada ferramenta. Os números de nível ficam mais abaixo. */
export const GESTOS = {
  /** Alcance da mira com cada ferramenta, em metros (nunca menor que o da mira de sempre). */
  alcanceEmMetros: { grabber: 3.5, hook: 6, hose: 8 },
  rake: {
    /** Andar para trás junta muito mais do que ficar parado. */
    paraTrasFator: 2.5,
    emPeFator: 1,
    /** Com o rastelo cheio, cada folha paga um pouco mais. */
    bonusCheio: 0.25,
    limiteDaBase: 12,
    limitePorNivel: 2,
    /** Recuando com o botão segurado, o monte continua preso até este tanto além do alcance. */
    arrastoEmMetros: 2.4,
    /** Onde os dentes tocam o chão, à frente da pessoa, e o quanto pegam em volta. */
    cabecaEmMetros: 1.5,
    varridaEmMetros: 0.7,
    /** O que não cabe na mochila cai espalhado neste raio, em espiral. */
    derramamentoEmMetros: 0.8,
    anguloDouradoEmRadianos: 2.4,
  },
  hook: {
    /** Força puxando andando para trás e parado: 100% contra 40%. */
    paraTrasFator: 1,
    emPeFator: 0.4,
    /** Ir até o alvo e, na volta, até a mão. */
    vooEmSegundos: 0.3,
    /** Preso, a corda estica este tanto além do alcance antes de soltar. */
    arrastoEmMetros: 4,
  },
  grabber: {
    puxadasPorSegundo: 6,
    /** Peças em sequência, sem intervalo maior que isto, tocam uma nota mais aguda. */
    vaoDoComboEmSegundos: 0.6,
    comprimentoDoCombo: 10,
    pecasDoBonusDoCombo: 5,
  },
  shovel: {
    cargaEmSegundos: 0.7,
    /** Soltar nesta faixa (parte da carga) joga a pá cheia. */
    bomDe: 0.7,
    bomPara: 0.88,
    fatorBom: 2,
    fatorDoErro: 0.5,
    /** Encheu e continuou segurando: joga sozinha, com o valor normal. */
    fatorAutomatico: 1,
  },
  axe: {
    /** Uma machadada inteira, e a parte dela em que a lâmina encosta. */
    golpeEmSegundos: 0.45,
    parteDaBatida: 0.55,
    /** Rende isto a mais do que puxar no mesmo tempo. */
    fatorDaPotencia: 4.6,
    /** Clicar nesta sobra de tempo já pede a machadada seguinte. */
    pedidoAntesEmSegundos: 0.15,
  },
  sledgehammer: {
    elevacaoEmSegundos: 0.6,
    quedaEmSegundos: 0.15,
    fatorDaPotencia: 4.8,
  },
  hose: {
    /** Um monte inteiro, no nível 1. */
    lavagemEmSegundos: 2,
    /** Peça de monte lavado paga isto a mais. */
    bonusLavado: 0.2,
    empurraoEmMetrosPorSegundo: 2,
    /** A força do risco no lodo, em relação à da pessoa. */
    fatorDoLodo: 4,
    /** De quanto em quanto o jato procura chão, monte ou parede. */
    passoEmMetros: 0.2,
    topoDaParedeEmMetros: 2.6,
    topoDoMonteEmMetros: 1,
    batidaDoMonteEmMetros: 0.5,
  },
  /** Andar para trás: a parte do passo contra o olhar que conta como "para trás". */
  paraTrasProduto: -0.3,
} as const;

/** O que cada nível de ferramenta soma. Os marcos 5 e 10 mudam o jeito de usar. */
export const NIVEIS_DA_FERRAMENTA = {
  /** Cada nível acima do 1 aumenta a força nesta parte. Machado e marreta têm a sua. */
  forcaPorNivel: 0.12,
  /** E o alcance dela, em metros. */
  alcancePorNivelEmMetros: 0.25,
  /** Pegador: a partir destes níveis pega 2 e 3 peças por vez. */
  pegadorDobroEm: 5,
  pegadorTriploEm: 10,
  /** Nos níveis 15 e 20 o Pegador pega 4 e 6 peças por vez. */
  pegadorQuadruploEm: 15,
  seisDoPegadorEm: 20,
  /** O que a barraca conta para a pessoa soltar e apertar de novo, na pá e na marreta. */
  soltarEmSegundos: 0.05,
  /** Marcos que a barraca anuncia. */
  marcos: [5, 10, 15, 20],
  /** A marreta muda mais vezes. */
  marcosDaMarreta: [3, 5, 7, 9, 10, 15],
  marcosDoMachado: [8, 15],
  marcosDaMangueira: [5, 8, 12, 15],
} as const;

/** A marreta nos marcos 15 e 20. Os das outras ficam nos arquivos niveis-… de cada ferramenta. */
export const USOS_ALTOS = {
  /** Marreta: a batida abala os montes e objetos grandes vizinhos, neste raio por marco. */
  respingoDaMarretaEmMetros: 2,
  /** E eles levam esta parte da força da batida. */
  parteDoRespingoDaMarreta: 0.5,
} as const;
