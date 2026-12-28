// Os 10 chamados dos moradores. Cada um é uma linha da tabela.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export type TipoDaMeta =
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

export interface RegrasDoPedido {
  id: string;
  /** Quem pede; `any` vale para qualquer morador que esteja na praça. */
  mandante: 'cida' | 'jorge' | 'manoel' | 'leo' | 'any';
  chaveDoTexto: string;
  meta: TipoDaMeta;
  /** Quantas peças/manchas/metros, conforme o tipo. */
  quantia: number;
  /** Só oferece depois deste número de áreas limpas. */
  areasMinimasProntas?: number;
  /** A loja da porta que o chamado manda limpar. */
  loja?: string;
  /** Só oferece se uma loja já foi aberta. */
  precisaLoja?: boolean;
  /** A região em que o chamado acontece; sem isto, é a praça. */
  regiao?: 'plaza' | 'market' | 'park';
  /** O objeto grande que o chamado quer; sem isto, qualquer um. */
  model?: NomeDoModelo;
  /** O conserto pedido pode estar sujo: limpa-se o lugar e depois monta. */
  primeiroLimpo?: boolean;
  /** Os móveis que o chamado manda lavar; `amount` é o raio em volta, em metros. */
  lugares?: readonly (readonly [number, number])[];
  /** O Caramelo late para o monte e sai com o osso. */
  osso?: boolean;
  /** Acontece uma vez só. */
  umaVez?: boolean;
  /** Prazo para o prêmio em dobro. */
  bonusEmSegundos?: number;
  /** Na praça da partida nova, o que troca: lá não há mancha. A posição na lista fica. */
  naFase?: { meta: TipoDaMeta; quantia: number; chaveDoTexto: string };
}

export const PEDIDOS: readonly RegrasDoPedido[] = [
  {
    id: 'cida-door',
    mandante: 'cida',
    chaveDoTexto: 'request.cidaDoor',
    meta: 'cleanDoor',
    quantia: 4,
    loja: 'shop.bakery',
  },
  {
    id: 'cida-watch',
    mandante: 'cida',
    chaveDoTexto: 'request.cidaWatch',
    meta: 'findSpot',
    quantia: 1,
  },
  {
    id: 'jorge-fridge',
    mandante: 'jorge',
    chaveDoTexto: 'request.jorgeFridge',
    meta: 'bigPull',
    quantia: 1,
  },
  {
    id: 'jorge-tires',
    mandante: 'jorge',
    chaveDoTexto: 'request.jorgeTires',
    meta: 'material',
    quantia: 25,
  },
  {
    id: 'manoel-curb',
    mandante: 'manoel',
    chaveDoTexto: 'request.manoelCurb',
    meta: 'cleanZone',
    quantia: 5,
    bonusEmSegundos: 90,
  },
  {
    id: 'manoel-sell',
    mandante: 'manoel',
    chaveDoTexto: 'request.manoelSell',
    meta: 'sellFull',
    quantia: 1,
  },
  {
    id: 'leo-ball',
    mandante: 'leo',
    chaveDoTexto: 'request.leoBall',
    meta: 'pileClear',
    quantia: 1,
  },
  {
    id: 'leo-dog',
    mandante: 'leo',
    chaveDoTexto: 'request.leoDog',
    meta: 'findSpot',
    quantia: 1,
    areasMinimasProntas: 2,
    umaVez: true,
  },
  {
    id: 'any-bench',
    mandante: 'any',
    chaveDoTexto: 'request.anyBench',
    meta: 'repairAny',
    quantia: 1,
  },
  {
    id: 'any-wall',
    mandante: 'any',
    chaveDoTexto: 'request.anyWall',
    meta: 'washStains',
    quantia: 3,
    naFase: { meta: 'cleanZone', quantia: 4, chaveDoTexto: 'request.anyMud' },
  },
  // A feira: cada um pede a seu jeito.
  {
    id: 'manoel-space',
    mandante: 'manoel',
    regiao: 'market',
    chaveDoTexto: 'request.manoelSpace',
    meta: 'repairAny',
    quantia: 1,
    primeiroLimpo: true,
  },
  {
    id: 'jorge-tomatoes',
    mandante: 'jorge',
    regiao: 'market',
    chaveDoTexto: 'request.jorgeTomatoes',
    meta: 'tomatoes',
    quantia: 12,
  },
  {
    id: 'jorge-cart',
    mandante: 'jorge',
    regiao: 'market',
    chaveDoTexto: 'request.jorgeCart',
    meta: 'sellFull',
    quantia: 1,
  },
  {
    id: 'cida-floor',
    mandante: 'cida',
    regiao: 'market',
    chaveDoTexto: 'request.cidaFloor',
    meta: 'cleanZone',
    quantia: 5,
  },
  {
    id: 'leo-piano',
    mandante: 'leo',
    regiao: 'market',
    chaveDoTexto: 'request.leoPiano',
    meta: 'bigPull',
    quantia: 1,
    model: 'piano',
  },
  // O parque.
  {
    id: 'cida-shade',
    mandante: 'cida',
    regiao: 'park',
    chaveDoTexto: 'request.cidaShade',
    meta: 'plantTree',
    quantia: 1,
  },
  {
    id: 'jorge-chess',
    mandante: 'jorge',
    regiao: 'park',
    chaveDoTexto: 'request.jorgeChess',
    meta: 'cleanPlaces',
    quantia: 2,
    lugares: [[-8.4, 4.4]],
  },
  {
    id: 'leo-slide',
    mandante: 'leo',
    regiao: 'park',
    chaveDoTexto: 'request.leoSlide',
    meta: 'slide',
    quantia: 1,
  },
  {
    id: 'manoel-picnic',
    mandante: 'manoel',
    regiao: 'park',
    chaveDoTexto: 'request.manoelPicnic',
    meta: 'cleanPlaces',
    quantia: 2,
    lugares: [
      [-12, -3],
      [-16, 4],
    ],
  },
  {
    id: 'leo-bone',
    mandante: 'leo',
    regiao: 'park',
    chaveDoTexto: 'request.leoBone',
    meta: 'pileClear',
    quantia: 1,
    osso: true,
    umaVez: true,
  },
];

export const PEDIDO = {
  /** O lugar sujo é procurado de 8 em 8 células da grade (cerca de meio metro). */
  casasDaAmostraDaZona: 8,
  /** Sem nada para pedir, só tenta de novo depois disto. */
  novaTentativaEmSegundos: 5,
  primeiraOfertaEmSegundos: 300,
  vaoMinimoEmSegundos: 180,
  vaoMaximoEmSegundos: 300,
  ofertaEmMetros: 2.5,
  /** Conversar com quem pediu aumenta o prêmio neste tanto. */
  fatorDaConversa: 1.1,
  /** Perto assim de quem pede o pedido não vence; perto do lugar, espera mais. */
  trabalhoEmMetros: 6,
  /** Ignorado por este tempo, o chamado dá lugar a outro. */
  esperaEmSegundos: 240,
  /** Com a pessoa no lugar do pedido, ele espera mais. */
  esperaPertoEmSegundos: 420,
  /** O mesmo chamado só volta depois deste tempo, a contar de quando foi feito. */
  voltaEmSegundos: 480,
  /** O prêmio é o que a pessoa ganharia neste tempo, medido nos últimos 5 minutos. */
  premioEmSegundos: 75,
  premioMinimoEmDinheiro: 25,
  /** O prêmio nunca passa do valor destas mochilas cheias; a conversa soma os 10% por cima. */
  premioMaximoEmMochilas: 1,
  /** O ponto de "achar algo" vale por este raio. */
  pontoEmMetros: 2.2,
  xzDoPonto: [
    [-14, 6],
    [14, -10],
  ],
} as const;

/** Os tomates do Seu Jorge: rolaram pelo corredor e em volta, e se catam passando por cima. */
export const CACA_DO_TOMATE = {
  pontos: [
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
  escolhaEmMetros: 1.1,
  /** A mesma esfera vermelha do caixote de tomate. */
  raioEmMetros: 0.12,
  cor: 0xd8322a,
} as const;
