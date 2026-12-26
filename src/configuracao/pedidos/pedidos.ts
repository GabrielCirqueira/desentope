// Os 10 chamados dos moradores (lote 9, tópico 173). Cada um é uma linha da tabela.
import type { ModelName } from '#configuracao/cena/modelos';

export type GoalKind =
  | 'cleanDoor' // limpar em volta da porta de uma loja
  | 'findSpot' // chegar a um ponto marcado
  | 'bigPull' // arrancar um objeto grande
  | 'material' // recolher peças do material da área
  | 'cleanZone' // limpar um trecho de calçada marcado
  | 'sellFull' // vender uma mochila cheia
  | 'pileClear' // desmontar um monte
  | 'repairAny' // fazer um conserto
  | 'washStains' // lavar manchas
  | 'tomatoes' // catar os tomates que rolaram
  | 'plantTree' // plantar a árvore mais perto de quem pede
  | 'cleanPlaces' // limpar um ou dois móveis marcados
  | 'slide'; // lavar o escorregador, montar e descer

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
  /** O objeto grande que o chamado quer; sem isto, qualquer um. */
  model?: ModelName;
  /** O conserto pedido pode estar sujo: limpa-se o lugar e depois monta. */
  cleanFirst?: boolean;
  /** Os móveis que o chamado manda lavar; `amount` é o raio em volta, em metros. */
  places?: readonly (readonly [number, number])[];
  /** O Caramelo late para o monte e sai com o osso. */
  bone?: boolean;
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
    cleanFirst: true,
  },
  {
    id: 'jorge-tomatoes',
    giver: 'jorge',
    region: 'market',
    textKey: 'request.jorgeTomatoes',
    goal: 'tomatoes',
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
    model: 'piano',
  },
  // O parque (tópico 194).
  {
    id: 'cida-shade',
    giver: 'cida',
    region: 'park',
    textKey: 'request.cidaShade',
    goal: 'plantTree',
    amount: 1,
  },
  {
    id: 'jorge-chess',
    giver: 'jorge',
    region: 'park',
    textKey: 'request.jorgeChess',
    goal: 'cleanPlaces',
    amount: 2,
    places: [[-8.4, 4.4]],
  },
  {
    id: 'leo-slide',
    giver: 'leo',
    region: 'park',
    textKey: 'request.leoSlide',
    goal: 'slide',
    amount: 1,
  },
  {
    id: 'manoel-picnic',
    giver: 'manoel',
    region: 'park',
    textKey: 'request.manoelPicnic',
    goal: 'cleanPlaces',
    amount: 2,
    places: [
      [-12, -3],
      [-16, 4],
    ],
  },
  {
    id: 'leo-bone',
    giver: 'leo',
    region: 'park',
    textKey: 'request.leoBone',
    goal: 'pileClear',
    amount: 1,
    bone: true,
    once: true,
  },
];

export const REQUEST = {
  /** O lugar sujo é procurado de 8 em 8 células da grade (cerca de meio metro). */
  zoneSampleCells: 8,
  /** Sem nada para pedir, só tenta de novo depois disto. */
  retrySeconds: 5,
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

/** Os tomates do Seu Jorge (F31): rolaram pelo corredor e em volta, e se catam passando por cima. */
export const TOMATO_HUNT = {
  spots: [
    [-12, -4.8],
    [-9.5, -3],
    [-8, -5],
    [-6.5, -3.6],
    [-4, -4.6],
    [-2.8, -2.8],
    [-1, -4.9],
    [0.8, -3.4],
    [2.5, -4.4],
    [-10.8, 1.6],
    [-6, 2.2],
    [-2, 1.4],
  ],
  pickMeters: 1.1,
  /** A mesma esfera vermelha do caixote de tomate. */
  radiusMeters: 0.12,
  color: 0xd8322a,
} as const;
