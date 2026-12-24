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
 * Quem tira cada material. Madeira e concreto usam o gancho e a pá enquanto o machado e a marreta
 * não entram (tópico 153). Ralo e tampão abrem com qualquer uma, inclusive as mãos.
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
  };

/** As mãos vazias (tópico 148): catam o solto mirado de perto, clicando ou segurando. */
export const HANDS = {
  reachMeters: 2.5,
  pullsPerSecond: 4,
  /** O solto tem de estar à frente: cosseno mínimo do ângulo com o olhar (no chão). */
  minForwardDot: 0.5,
} as const;
