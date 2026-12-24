// O estado do lote 9: consertos, lojas, chamados e moradores (tópico 162).
import { REPAIRS } from '../config/repairs';
import { REQUEST } from '../config/requests';
import type { ResidentId } from '../config/residents';
import { SHOPS } from '../config/shops';

export type RequestStage = 'none' | 'offered' | 'accepted';

export interface RequestState {
  stage: RequestStage;
  /** A linha da tabela de chamados em andamento. */
  rule: number;
  /** O morador que pediu (quando a regra aceita qualquer um, o escolhido). */
  giver: ResidentId | null;
  /** Alvo (ou ponto) que o chamado marca, e o quanto já foi feito. */
  targetIndex: number;
  spotX: number;
  spotZ: number;
  progress: number;
  /** Quanto o chamado paga e em que momento da partida foi aceito. */
  prizeDollars: number;
  acceptedAtSeconds: number;
  /** Quando o próximo pode ser oferecido (segundos de partida). */
  nextOfferSeconds: number;
  /** O tipo do último, para não repetir duas vezes seguidas. */
  lastRule: number;
}

export interface RevivalState {
  repaired: boolean[];
  shopOpen: boolean[];
  /** Tábuas já soltas de cada loja (0 a 3), e o quanto da porta já subiu. */
  shopPlanks: number[];
  shopPaid: boolean[];
  /** Segundos de aluguel guardados em cada loja. */
  rentSeconds: number[];
  /** O que está sendo segurado com E, para o desenho mostrar o anel. */
  holdKind: 'none' | 'repair' | 'shop';
  holdIndex: number;
  holdSeconds: number;
  /** E estava segurado no passo anterior: aceitar um chamado vale só ao apertar. */
  held: boolean;
  request: RequestState;
  requestsDone: number;
  dogFound: boolean;
  /** Média do dinheiro ganho por segundo nos últimos 5 minutos. */
  incomeRate: number;
  lastMoney: number;
}

export function createRequest(): RequestState {
  return {
    stage: 'none',
    rule: -1,
    giver: null,
    targetIndex: -1,
    spotX: 0,
    spotZ: 0,
    progress: 0,
    prizeDollars: 0,
    acceptedAtSeconds: 0,
    nextOfferSeconds: REQUEST.firstOfferSeconds,
    lastRule: -1,
  };
}

export function createRevival(): RevivalState {
  return {
    repaired: REPAIRS.map(() => false),
    shopOpen: SHOPS.map(() => false),
    shopPlanks: SHOPS.map(() => 0),
    shopPaid: SHOPS.map(() => false),
    rentSeconds: SHOPS.map(() => 0),
    holdKind: 'none',
    holdIndex: -1,
    holdSeconds: 0,
    held: false,
    request: createRequest(),
    requestsDone: 0,
    dogFound: false,
    incomeRate: 0,
    lastMoney: 0,
  };
}
