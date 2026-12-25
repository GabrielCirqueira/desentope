// Os 10 chamados dos moradores (lote 9, tópico 173). Cada um é uma linha da tabela.
export type GoalKind =
  | 'cleanDoor' // limpar em volta da porta de uma loja
  | 'findSpot' // chegar a um ponto marcado
  | 'bigPull' // arrancar um objeto grande
  | 'material' // recolher peças do material da área
  | 'cleanZone' // limpar um trecho de calçada marcado
  | 'sellFull' // vender uma mochila cheia
  | 'pileClear' // desmontar um monte
  | 'repairAny' // fazer um conserto
  | 'washStains'; // lavar manchas

export interface RequestRules {
  id: string;
  /** Quem pede; `any` vale para qualquer morador que esteja na praça. */
  giver: 'cida' | 'jorge' | 'manoel' | 'leo' | 'any';
  textKey: string;
  goal: GoalKind;
  /** Quantas peças/manchas/metros, conforme o tipo. */
  amount: number;
  /** Só oferece depois deste número de áreas limpas. */
  minAreasDone?: number;
  /** Só oferece se uma loja já foi aberta. */
  needsShop?: boolean;
  /** A região em que o chamado acontece; sem isto, é a praça. */
  region?: 'plaza' | 'market' | 'park';
  /** Acontece uma vez só. */
  once?: boolean;
  /** Prazo para o prêmio em dobro. */
  bonusSeconds?: number;
}

export const REQUESTS: readonly RequestRules[] = [
  { id: 'cida-door', giver: 'cida', textKey: 'request.cidaDoor', goal: 'cleanDoor', amount: 4 },
  { id: 'cida-watch', giver: 'cida', textKey: 'request.cidaWatch', goal: 'findSpot', amount: 1 },
  {
    id: 'jorge-fridge',
    giver: 'jorge',
    textKey: 'request.jorgeFridge',
    goal: 'bigPull',
    amount: 1,
  },
  {
    id: 'jorge-tires',
    giver: 'jorge',
    textKey: 'request.jorgeTires',
    goal: 'material',
    amount: 25,
  },
  {
    id: 'manoel-curb',
    giver: 'manoel',
    textKey: 'request.manoelCurb',
    goal: 'cleanZone',
    amount: 5,
    bonusSeconds: 90,
  },
  {
    id: 'manoel-sell',
    giver: 'manoel',
    textKey: 'request.manoelSell',
    goal: 'sellFull',
    amount: 1,
  },
  { id: 'leo-ball', giver: 'leo', textKey: 'request.leoBall', goal: 'pileClear', amount: 1 },
  {
    id: 'leo-dog',
    giver: 'leo',
    textKey: 'request.leoDog',
    goal: 'findSpot',
    amount: 1,
    minAreasDone: 2,
    once: true,
  },
  { id: 'any-bench', giver: 'any', textKey: 'request.anyBench', goal: 'repairAny', amount: 1 },
  { id: 'any-wall', giver: 'any', textKey: 'request.anyWall', goal: 'washStains', amount: 3 },
  // A feira (tópico 190): cada um pede a seu jeito.
  {
    id: 'manoel-space',
    giver: 'manoel',
    region: 'market',
    textKey: 'request.manoelSpace',
    goal: 'repairAny',
    amount: 1,
  },
  {
    id: 'jorge-tomatoes',
    giver: 'jorge',
    region: 'market',
    textKey: 'request.jorgeTomatoes',
    goal: 'material',
    amount: 12,
  },
  {
    id: 'jorge-cart',
    giver: 'jorge',
    region: 'market',
    textKey: 'request.jorgeCart',
    goal: 'sellFull',
    amount: 1,
  },
  {
    id: 'cida-floor',
    giver: 'cida',
    region: 'market',
    textKey: 'request.cidaFloor',
    goal: 'cleanZone',
    amount: 5,
  },
  {
    id: 'leo-piano',
    giver: 'leo',
    region: 'market',
    textKey: 'request.leoPiano',
    goal: 'bigPull',
    amount: 1,
  },
  // O parque (tópico 194).
  {
    id: 'cida-shade',
    giver: 'cida',
    region: 'park',
    textKey: 'request.cidaShade',
    goal: 'repairAny',
    amount: 1,
  },
  {
    id: 'jorge-chess',
    giver: 'jorge',
    region: 'park',
    textKey: 'request.jorgeChess',
    goal: 'washStains',
    amount: 1,
  },
  {
    id: 'leo-slide',
    giver: 'leo',
    region: 'park',
    textKey: 'request.leoSlide',
    goal: 'washStains',
    amount: 2,
  },
  {
    id: 'manoel-picnic',
    giver: 'manoel',
    region: 'park',
    textKey: 'request.manoelPicnic',
    goal: 'cleanZone',
    amount: 5,
  },
  {
    id: 'leo-bone',
    giver: 'leo',
    region: 'park',
    textKey: 'request.leoBone',
    goal: 'pileClear',
    amount: 1,
  },
];

export const REQUEST = {
  firstOfferSeconds: 300,
  minGapSeconds: 180,
  maxGapSeconds: 300,
  offerMeters: 2.5,
  /** O prêmio é o que a pessoa ganharia neste tempo, medido nos últimos 5 minutos. */
  prizeSeconds: 75,
  minPrizeDollars: 25,
  /** O ponto de "achar algo" vale por este raio. */
  spotMeters: 2.2,
  spotXz: [
    [-14, 6],
    [14, -10],
  ],
} as const;
