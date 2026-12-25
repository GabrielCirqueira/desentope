// A ferramenta muda conforme o nível de Força. Em ordem crescente.
export const TOOLS = [
  { id: 'hand', strengthLevel: 0 },
  { id: 'shovel', strengthLevel: 4 },
  { id: 'hook', strengthLevel: 8 },
  { id: 'hose', strengthLevel: 12 },
  { id: 'suction', strengthLevel: 16 },
] as const;

export type ToolId = (typeof TOOLS)[number]['id'];

// ---- Ferramentas de gari (lote 8, tópico 142) ----
// A barra de ferramentas e a barraca ainda não existem: por ora é só a regra de quem tira o quê.

/** O que cada ferramenta de gari é. `hands` são as mãos vazias, que ninguém compra. */
export const GARI_TOOL_IDS = [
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
export type GariToolId = (typeof GARI_TOOL_IDS)[number];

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

/** O material do monte e do solto de cada área, na ordem de `areas.ts`. */
export const AREA_MATERIALS: readonly Material[] = [
  'leaves',
  'bags',
  'bottles',
  'mud',
  'wood',
  'tires',
  'metal',
  'concrete',
];

/**
 * Quem tira cada material. Madeira e concreto saem com o gancho e a pá, e mais depressa com o
 * machado e a marreta (tópico 153). Ralo e tampão abrem com qualquer uma, inclusive as mãos.
 */
export const TAKEN_BY: Record<Material, readonly GariToolId[]> = {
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
  drain: GARI_TOOL_IDS,
};

/** Número de níveis de cada ferramenta comprada; o preço sai no tópico 158. */
export const GARI_TOOL_LEVELS = 10;

/** Os níveis 11 a 15 abrem com a feira e os 16 a 20 com o parque (tópico 195). */
export const TOOL_LEVEL_CAPS = { plaza: 10, market: 15, park: 20 } as const;

/** Com o que a partida começa: o Escovão, nível 1, na mão. */
export const STARTING_TOOL: GariToolId = 'scrubber';

/**
 * Preço provisório das ferramentas: base × crescimento ^ nível atual. O nível 0 é comprar a
 * ferramenta. TODO(tópico 158): os preços de verdade saem da medição do ritmo.
 */
export const GARI_TOOL_COST: Partial<Record<GariToolId, { baseCost: number; costGrowth: number }>> =
  {
    rake: { baseCost: 60, costGrowth: 1.9 },
    grabber: { baseCost: 120, costGrowth: 1.9 },
    shovel: { baseCost: 300, costGrowth: 1.9 },
    hook: { baseCost: 700, costGrowth: 1.9 },
    hose: { baseCost: 1500, costGrowth: 1.9 },
    // Opcionais: o gancho e a pá também tiram madeira e concreto, mais devagar.
    axe: { baseCost: 3000, costGrowth: 1.9 },
    sledgehammer: { baseCost: 6000, costGrowth: 1.9 },
  };

/** As mãos vazias (tópico 148): catam o solto mirado de perto, clicando ou segurando. */
export const HANDS = {
  reachMeters: 2.5,
  pullsPerSecond: 4,
  /** O solto tem de estar à frente: cosseno mínimo do ângulo com o olhar (no chão). */
  minForwardDot: 0.5,
} as const;

/** O gesto de cada ferramenta (tópicos 149 a 154). Os números de nível ficam no tópico 155. */
export const GESTURES = {
  /** Alcance da mira com cada ferramenta, em metros (nunca menor que o da mira de sempre). */
  reachMeters: { grabber: 3.5, hook: 6, hose: 8 },
  rake: {
    /** Andar para trás junta muito mais do que ficar parado. */
    backwardFactor: 2.5,
    standingFactor: 1,
    /** Com o rastelo cheio, cada folha paga um pouco mais. */
    fullBonus: 0.25,
    baseLimit: 12,
    limitPerLevel: 2,
    /** Recuando com o botão segurado, o monte continua preso até este tanto além do alcance. */
    dragMeters: 2.4,
    /** Onde os dentes tocam o chão, à frente da pessoa, e o quanto pegam em volta. */
    headMeters: 1.5,
    sweepMeters: 0.7,
    /** O que não cabe na mochila cai espalhado neste raio, em espiral. */
    spillMeters: 0.8,
    goldenAngleRadians: 2.4,
  },
  hook: {
    /** Força puxando andando para trás e parado: 100% contra 40%. */
    backwardFactor: 1,
    standingFactor: 0.4,
    /** Ir até o alvo e, na volta, até a mão. */
    flightSeconds: 0.3,
    /** Preso, a corda estica este tanto além do alcance antes de soltar. */
    dragMeters: 4,
  },
  grabber: {
    pullsPerSecond: 6,
    /** Peças em sequência, sem intervalo maior que isto, tocam uma nota mais aguda. */
    comboGapSeconds: 0.6,
    comboLength: 10,
    comboBonusPieces: 5,
  },
  shovel: {
    chargeSeconds: 0.7,
    /** Soltar nesta faixa (parte da carga) joga a pá cheia. */
    goodFrom: 0.7,
    goodTo: 0.88,
    goodFactor: 2,
    missFactor: 0.5,
    /** Encheu e continuou segurando: joga sozinha, com o valor normal. */
    autoFactor: 1,
  },
  axe: {
    /** Uma machadada inteira, e a parte dela em que a lâmina encosta. */
    swingSeconds: 0.45,
    hitShare: 0.55,
    /** Rende isto a mais do que puxar no mesmo tempo. */
    powerFactor: 1.25,
  },
  sledgehammer: {
    liftSeconds: 0.6,
    dropSeconds: 0.15,
    powerFactor: 1.5,
  },
  hose: {
    /** Um monte inteiro, no nível 1. */
    washSeconds: 2,
    /** Peça de monte lavado paga isto a mais. */
    washedBonus: 0.2,
    pushMetersPerSecond: 2,
    /** O que está a até este tanto de onde a água bate. */
    splashMeters: 0.7,
    /** O risco no lodo, e a força dele em relação à da pessoa. */
    lineMeters: 0.4,
    sludgeFactor: 4,
    /** De quanto em quanto o jato procura chão, monte ou parede. */
    stepMeters: 0.2,
    wallTopMeters: 2.6,
    pileTopMeters: 1,
    pileHitMeters: 0.5,
  },
  /** Andar para trás: a parte do passo contra o olhar que conta como "para trás". */
  backwardDot: -0.3,
} as const;

/** O que cada nível de ferramenta soma (tópico 155). Os marcos 5 e 10 mudam o jeito de usar. */
export const TOOL_LEVELS = {
  /** Cada nível acima do 1 aumenta a força da ferramenta nesta parte. */
  strengthPerLevel: 0.12,
  /** E o alcance dela, em metros. */
  reachPerLevelMeters: 0.25,
  /** Pegador: a partir destes níveis pega 2 e 3 peças por vez. */
  grabberDoubleAt: 5,
  grabberTripleAt: 10,
  /** Nos níveis 15 e 20 o Pegador pega 4 e 6 peças por vez. */
  grabberQuadAt: 15,
  grabberSixAt: 20,
  /** Marcos que a barraca anuncia. */
  milestones: [5, 10, 15, 20],
  /** Os marcos 15 e 20 anunciados pela barraca: o Pegador pega mais por vez, os outros ganham força. */
  upperMilestoneTools: [
    'scrubber',
    'rake',
    'grabber',
    'shovel',
    'hook',
    'hose',
    'axe',
    'sledgehammer',
  ] as readonly GariToolId[],
  /** Nos níveis 15 e 20, estas ferramentas ganham esta força a mais cada vez (TODO(195): o jeito novo de usar de cada uma). */
  upperPowerShare: 0.3,
} as const;

/** O jeito novo de usar de cada ferramenta nos marcos 15 e 20 (tópico 195), a cada marco. */
export const UPPER_USES = {
  /** Alcance a mais, em metros: o rastelo junta de longe, a pá arremessa, o gancho e a mangueira alcançam mais. */
  reachMeters: { rake: 1.5, shovel: 1.5, hook: 1, hose: 1 } as Partial<Record<GariToolId, number>>,
  /** Machado: duas batidas no 15 e uma só no 20, contadas como força a mais por marco. */
  axeStrengthPerMark: 1.8,
  /** Marreta: a batida abala os montes e objetos grandes vizinhos, neste raio por marco. */
  sledgeSplashMeters: 2,
  /** E eles levam esta parte da força da batida. */
  sledgeSplashShare: 0.5,
} as const;
